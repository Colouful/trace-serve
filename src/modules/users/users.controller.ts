import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  BadRequestException,
  ForbiddenException,
  Inject,
  forwardRef,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { JwtAuthGuard } from '../../core/guard/jwt.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { WebsitesService } from '../websites/websites.service';
import { TeamsService } from '../teams/teams.service';

@ApiTags('用户管理')
@Controller('users')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
    @Inject(forwardRef(() => WebsitesService))
    private readonly websitesService: WebsitesService,
    @Inject(forwardRef(() => TeamsService))
    private readonly teamsService: TeamsService,
  ) {}

  @ApiOperation({ summary: '获取用户列表' })
  @Get()
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'pageSize', required: false, type: Number })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({ name: 'orderBy', required: false, type: String })
  @ApiQuery({ name: 'sortDescending', required: false, type: Boolean })
  async findAll(
    @Query('page') page?: number,
    @Query('pageSize') pageSize?: number,
    @Query('search') search?: string,
    @Query('orderBy') orderBy?: string,
    @Query('sortDescending') sortDescending?: boolean,
    @CurrentUser() user?: any,
  ) {
    if (!(await this.usersService.canViewUsers(user))) {
      throw new ForbiddenException();
    }

    return this.usersService.findAll(
      page ? Number(page) : 1,
      pageSize ? Number(pageSize) : 20,
      search,
      orderBy || 'createdAt',
      sortDescending !== undefined ? sortDescending === true : true,
    );
  }

  @ApiOperation({ summary: '获取单个用户信息' })
  @Get(':userId')
  async findOne(@Param('userId') userId: string, @CurrentUser() user?: any) {
    if (!(await this.usersService.canViewUser(user, userId))) {
      throw new ForbiddenException();
    }

    return this.usersService.findOne(userId);
  }

  @ApiOperation({ summary: '创建用户' })
  @Post()
  async create(
    @Body() createUserDto: CreateUserDto,
    @CurrentUser() user?: any,
  ) {
    if (!(await this.usersService.canCreateUser(user))) {
      throw new ForbiddenException();
    }

    return this.usersService.create(createUserDto, user);
  }

  @ApiOperation({ summary: '更新用户信息' })
  @Post(':userId')
  async update(
    @Param('userId') userId: string,
    @Body() updateUserDto: UpdateUserDto,
    @CurrentUser() user?: any,
  ) {
    if (!(await this.usersService.canUpdateUser(user, userId))) {
      throw new ForbiddenException();
    }

    return this.usersService.update(userId, updateUserDto, user);
  }

  @ApiOperation({ summary: '删除用户' })
  @Delete(':userId')
  async delete(@Param('userId') userId: string, @CurrentUser() user?: any) {
    if (!(await this.usersService.canDeleteUser(user))) {
      throw new ForbiddenException();
    }

    await this.usersService.delete(userId, user);
    return { message: 'User deleted successfully' };
  }

  @ApiOperation({ summary: '获取用户的网站列表' })
  @Get(':userId/websites')
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'pageSize', required: false, type: Number })
  @ApiQuery({ name: 'includeTeams', required: false, type: Boolean })
  async getUserWebsites(
    @Param('userId') userId: string,
    @Query('page') page?: number,
    @Query('pageSize') pageSize?: number,
    @Query('includeTeams') includeTeams?: boolean,
    @CurrentUser() user?: any,
  ) {
    // 使用统一的权限服务进行验证（防止越权访问）
    if (!(await this.usersService.canViewUser(user, userId))) {
      throw new ForbiddenException('You do not have permission to view this user');
    }

    return this.websitesService.findAll(
      userId,
      page ? Number(page) : 1,
      pageSize ? Number(pageSize) : 20,
      undefined,
      'name',
      includeTeams === true,
    );
  }

  @ApiOperation({ summary: '获取用户的团队列表' })
  @Get(':userId/teams')
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'pageSize', required: false, type: Number })
  async getUserTeams(
    @Param('userId') userId: string,
    @Query('page') page?: number,
    @Query('pageSize') pageSize?: number,
    @CurrentUser() user?: any,
  ) {
    // 使用统一的权限服务进行验证（防止越权访问）
    if (!(await this.usersService.canViewUser(user, userId))) {
      throw new ForbiddenException('You do not have permission to view this user');
    }

    return this.teamsService.findAll(
      userId,
      page ? Number(page) : 1,
      pageSize ? Number(pageSize) : 20,
    );
  }
}
