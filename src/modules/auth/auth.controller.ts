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

  @ApiOperation({ summary: '用户登录' })
  @Public()
  @Post('login')
  async login(@Body() loginDto: LoginDto) {
    const user = await this.authService.validateUser(
      loginDto.username,
      loginDto.password,
    );

    if (!user) {
      throw new UnauthorizedException('Incorrect username or password');
    }

    return this.authService.login(user);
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
