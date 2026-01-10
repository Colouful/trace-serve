import {
  Controller,
  Post,
  Get,
  Body,
  Query,
  UseGuards,
  Request,
  UnauthorizedException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { JwtAuthGuard } from '../../core/guard/jwt.guard';
import { Public } from '../../common/public.decorator';

@ApiTags('认证')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @ApiOperation({ summary: '获取验证码' })
  @Public()
  @Get('captcha')
  async getCaptcha() {
    const captchaData = await this.authService.generateCaptcha();
    return {
      captchaId: captchaData.captchaId,
      captchaSvg: captchaData.svg,
    };
  }

  @ApiOperation({ summary: '用户登录' })
  @Public()
  @Post('login')
  async login(@Body() loginDto: LoginDto) {
    // 先验证验证码
    await this.authService.verifyCaptcha(
      loginDto.captchaId,
      loginDto.captcha,
    );

    // 验证码通过后，再检查用户是否被禁止登录
    await this.authService.checkLoginBanned(loginDto.username);

    const result = await this.authService.validateUser(
      loginDto.username,
      loginDto.password,
    );

    if (!result || !result.user) {
      const failureCount = result?.failureCount || 0;
      const remainingAttempts = Math.max(0, 5 - failureCount);
      const message =
        remainingAttempts > 0
          ? `用户名或密码不正确，当前是第${failureCount}次失败，还剩${remainingAttempts}次机会`
          : '用户名或密码不正确，账号已被禁止登录2小时';
      throw new UnauthorizedException(message);
    }

    // 登录成功，确保清除失败记录和禁止登录标记
    await this.authService.clearLoginFailure(loginDto.username);

    const loginResult = await this.authService.login(result.user);
    // 登录成功，返回失败次数为0
    return {
      ...loginResult,
      failureCount: 0,
    };
  }

  @ApiOperation({ summary: '验证token并获取用户信息' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post('verify')
  async verify(@Request() req) {
    return this.authService.verify(req.user.userId);
  }

  @ApiOperation({ summary: '用户登出' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post('logout')
  async logout() {
    // 登出逻辑（如果需要清除Redis中的token，可以在这里实现）
    return { message: 'Logged out successfully' };
  }

  @ApiOperation({ summary: 'SSO认证' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post('sso')
  async sso(@Request() req) {
    // SSO认证逻辑
    // 如果Redis可用，保存认证token
    // 返回用户信息和token
    return this.authService.verify(req.user.userId);
  }

  @ApiOperation({ summary: '免密登录（CAS ticket）' })
  @Public()
  @Get('ticket-login')
  @ApiQuery({ name: 'ticket', required: true, description: 'CAS返回的ticket' })
  async passwordlessLogin(@Query('ticket') ticket: string) {
    return this.authService.passwordlessLoginByTicket(ticket);
  }
}
