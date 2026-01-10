import { Controller, Get, Post, Body, UseGuards, Query } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { UsersService } from '../users/users.service';
import { ChangePasswordDto } from '../users/dto/change-password.dto';
import { JwtAuthGuard } from '../../core/guard/jwt.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { AuthService } from '../auth/auth.service';
import { WebsitesService } from '../websites/websites.service';
import { TeamsService } from '../teams/teams.service';

@ApiTags('当前用户')
@Controller('me')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class MeController {
  constructor(
    private readonly usersService: UsersService,
    private readonly authService: AuthService,
    private readonly websitesService: WebsitesService,
    private readonly teamsService: TeamsService,
  ) {}

  @ApiOperation({ summary: '获取当前用户信息' })
  @Get()
  async getMe(@CurrentUser() user: any) {
    return this.authService.verify(user.userId);
  }

  @ApiOperation({ summary: '修改密码' })
  @Post('password')
  async changePassword(
    @Body() changePasswordDto: ChangePasswordDto,
    @CurrentUser() user: any,
  ) {
    return this.usersService.changePassword(user.userId, changePasswordDto, user);
  }

  @ApiOperation({ summary: '获取当前用户的网站列表' })
  @Get('websites')
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'pageSize', required: false, type: Number })
  @ApiQuery({ name: 'includeTeams', required: false, type: Boolean })
  async getMyWebsites(
    @Query('page') page?: number,
    @Query('pageSize') pageSize?: number,
    @Query('includeTeams') includeTeams?: boolean,
    @CurrentUser() user?: any,
  ) {
    return this.websitesService.findAll(
      user.userId,
      page ? Number(page) : 1,
      pageSize ? Number(pageSize) : 20,
      undefined,
      'name',
      includeTeams === true,
    );
  }

  @ApiOperation({ summary: '获取当前用户的团队列表' })
  @Get('teams')
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'pageSize', required: false, type: Number })
  async getMyTeams(
    @Query('page') page?: number,
    @Query('pageSize') pageSize?: number,
    @CurrentUser() user?: any,
  ) {
    return this.teamsService.findAll(
      user.userId,
      page ? Number(page) : 1,
      pageSize ? Number(pageSize) : 20,
    );
  }
}
