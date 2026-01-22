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
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TeamsService } from './teams.service';
import { CreateTeamDto } from './dto/create-team.dto';
import { UpdateTeamDto } from './dto/update-team.dto';
import { JoinTeamDto } from './dto/join-team.dto';
import { CreateTeamUserDto, TeamRole } from './dto/create-team-user.dto';
import { UpdateTeamUserDto } from './dto/update-team-user.dto';
import { JwtAuthGuard } from '../../core/guard/jwt.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Link } from '../../entities/link.entity';
import { Pixel } from '../../entities/pixel.entity';
import { TeamUser } from '../../entities/team-user.entity';
import { ROLES } from '../../constant/Roles';

@ApiTags('团队管理')
@Controller('teams')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class TeamsController {
  constructor(
    private readonly teamsService: TeamsService,
    @InjectRepository(Link)
    private linkRepository: Repository<Link>,
    @InjectRepository(Pixel)
    private pixelRepository: Repository<Pixel>,
    @InjectRepository(TeamUser)
    private teamUserRepository: Repository<TeamUser>,
  ) {}

  @ApiOperation({ summary: '获取团队列表' })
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
    return this.teamsService.findAll(
      user.userId,
      page ? Number(page) : 1,
      pageSize ? Number(pageSize) : 20,
      search,
      orderBy,
      sortDescending !== undefined ? sortDescending === true : false,
    );
  }

  @ApiOperation({ summary: '创建团队' })
  @Post()
  async create(
    @Body() createTeamDto: CreateTeamDto,
    @CurrentUser() user?: any,
  ) {
    if (!(await this.teamsService.canCreateTeam(user))) {
      throw new ForbiddenException();
    }

    return this.teamsService.create(createTeamDto, user.userId);
  }

  @ApiOperation({ summary: '加入团队' })
  @Post('join')
  async joinTeam(@Body() joinTeamDto: JoinTeamDto, @CurrentUser() user?: any) {
    return this.teamsService.joinTeam(joinTeamDto.accessCode, user.userId);
  }

  @ApiOperation({ summary: '获取团队成员列表' })
  @Get(':teamId/users')
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'pageSize', required: false, type: Number })
  @ApiQuery({ name: 'search', required: false, type: String })
  async getTeamUsers(
    @Param('teamId') teamId: string,
    @Query('page') page?: number,
    @Query('pageSize') pageSize?: number,
    @Query('search') search?: string,
    @CurrentUser() user?: any,
  ) {
    if (!(await this.teamsService.canViewTeam(user, teamId))) {
      throw new ForbiddenException('You must be a member of this team.');
    }

    return this.teamsService.getTeamUsers(
      teamId,
      page ? Number(page) : 1,
      pageSize ? Number(pageSize) : 20,
      search,
    );
  }

  @ApiOperation({ summary: '添加团队成员' })
  @Post(':teamId/users')
  async createTeamUser(
    @Param('teamId') teamId: string,
    @Body() createTeamUserDto: CreateTeamUserDto,
    @CurrentUser() user?: any,
  ) {
    if (!(await this.teamsService.canUpdateTeam(user, teamId))) {
      throw new ForbiddenException(
        'You must be the owner/manager of this team.',
      );
    }

    return this.teamsService.createTeamUser(
      teamId,
      createTeamUserDto.userId,
      createTeamUserDto.role,
    );
  }

  @ApiOperation({ summary: '获取团队成员信息' })
  @Get(':teamId/users/:userId')
  async getTeamUser(
    @Param('teamId') teamId: string,
    @Param('userId') userId: string,
    @CurrentUser() user?: any,
  ) {
    if (!(await this.teamsService.canUpdateTeam(user, teamId))) {
      throw new ForbiddenException(
        'You must be the owner/manager of this team.',
      );
    }

    const teamUser = await this.teamsService.getTeamUser(teamId, userId);
    if (!teamUser) {
      throw new ForbiddenException('The User does not exists on this team.');
    }

    return teamUser;
  }

  @ApiOperation({ summary: '更新团队成员角色' })
  @Post(':teamId/users/:userId')
  async updateTeamUser(
    @Param('teamId') teamId: string,
    @Param('userId') userId: string,
    @Body() updateTeamUserDto: UpdateTeamUserDto,
    @CurrentUser() user?: any,
  ) {
    // 基础权限检查
    if (!(await this.teamsService.canUpdateTeam(user, teamId))) {
      throw new ForbiddenException(
        'You do not have permission to update this team',
      );
    }

    // 获取目标成员信息
    const targetTeamUser = await this.teamsService.getTeamUser(teamId, userId);
    if (!targetTeamUser) {
      throw new ForbiddenException('The user does not exist on this team');
    }

    // 获取当前用户的团队角色
    const currentUserTeamUser = await this.teamsService.getTeamUser(
      teamId,
      user.userId,
    );

    // 防止非owner将用户提升为owner
    if (updateTeamUserDto.role === TeamRole.TEAM_OWNER) {
      // 只有管理员或当前owner可以分配owner角色
      if (!user.isAdmin && currentUserTeamUser?.role !== ROLES.TEAM_OWNER) {
        throw new ForbiddenException('Only team owner can assign owner role');
      }
    }

    // 防止降级owner（除unless是管理员、自己降级、或有其他owner）
    if (
      targetTeamUser.role === ROLES.TEAM_OWNER &&
      updateTeamUserDto.role !== TeamRole.TEAM_OWNER
    ) {
      // 管理员可以降级
      if (user.isAdmin) {
        // 管理员操作，需要确保不是最后一个owner
        const ownerCount = await this.teamUserRepository.count({
          where: { teamId, role: ROLES.TEAM_OWNER },
        });

        if (ownerCount <= 1) {
          throw new ForbiddenException('Cannot demote the last team owner');
        }
      }
      // 用户降级自己
      else if (user.userId === userId) {
        // 允许owner降级自己，但要确保不是最后一个owner
        const ownerCount = await this.teamUserRepository.count({
          where: { teamId, role: ROLES.TEAM_OWNER },
        });

        if (ownerCount <= 1) {
          throw new ForbiddenException(
            'Cannot demote yourself as you are the last team owner',
          );
        }
      }
      // 其他owner降级另一个owner
      else if (currentUserTeamUser?.role === ROLES.TEAM_OWNER) {
        // 允许，但要确保不是最后一个owner
        const ownerCount = await this.teamUserRepository.count({
          where: { teamId, role: ROLES.TEAM_OWNER },
        });

        if (ownerCount <= 1) {
          throw new ForbiddenException('Cannot demote the last team owner');
        }
      }
      // 非owner试图降级owner
      else {
        throw new ForbiddenException(
          'You do not have permission to demote a team owner',
        );
      }
    }

    // 防止manager提升自己
    if (
      user.userId === userId &&
      updateTeamUserDto.role === TeamRole.TEAM_OWNER &&
      targetTeamUser.role !== ROLES.TEAM_OWNER
    ) {
      throw new ForbiddenException('You cannot promote yourself to owner');
    }

    // 执行更新
    return this.teamsService.updateTeamUser(
      targetTeamUser.id,
      updateTeamUserDto.role,
    );
  }

  @ApiOperation({ summary: '删除团队成员' })
  @Delete(':teamId/users/:userId')
  async deleteTeamUser(
    @Param('teamId') teamId: string,
    @Param('userId') userId: string,
    @CurrentUser() user?: any,
  ) {
    if (!(await this.teamsService.canDeleteTeamUser(user, teamId, userId))) {
      throw new ForbiddenException(
        'You do not have permission to remove this member',
      );
    }

    // 获取目标成员信息
    const targetTeamUser = await this.teamsService.getTeamUser(teamId, userId);
    if (!targetTeamUser) {
      throw new ForbiddenException('The user does not exist on this team');
    }

    // 防止删除最后一个owner
    if (targetTeamUser.role === ROLES.TEAM_OWNER) {
      const ownerCount = await this.teamUserRepository.count({
        where: { teamId, role: ROLES.TEAM_OWNER },
      });

      if (ownerCount <= 1) {
        throw new ForbiddenException(
          'Cannot remove the last team owner. Please assign another owner first.',
        );
      }
    }

    await this.teamsService.removeTeamUser(teamId, userId);
    return { message: 'Team user removed successfully' };
  }

  @ApiOperation({ summary: '获取团队网站列表' })
  @Get(':teamId/websites')
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'pageSize', required: false, type: Number })
  @ApiQuery({ name: 'search', required: false, type: String })
  async getTeamWebsites(
    @Param('teamId') teamId: string,
    @Query('page') page?: number,
    @Query('pageSize') pageSize?: number,
    @Query('search') search?: string,
    @CurrentUser() user?: any,
  ) {
    if (!(await this.teamsService.canViewTeam(user, teamId))) {
      throw new ForbiddenException();
    }

    return this.teamsService.getTeamWebsites(
      teamId,
      page ? Number(page) : 1,
      pageSize ? Number(pageSize) : 20,
      search,
    );
  }

  @ApiOperation({ summary: '获取团队链接列表' })
  @Get(':teamId/links')
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'pageSize', required: false, type: Number })
  @ApiQuery({ name: 'search', required: false, type: String })
  async getTeamLinks(
    @Param('teamId') teamId: string,
    @Query('page') page?: number,
    @Query('pageSize') pageSize?: number,
    @Query('search') search?: string,
    @CurrentUser() user?: any,
  ) {
    if (!(await this.teamsService.canViewTeam(user, teamId))) {
      throw new ForbiddenException();
    }

    const queryBuilder = this.linkRepository.createQueryBuilder('link');
    queryBuilder
      .where('link.teamId = :teamId', { teamId })
      .andWhere('link.deletedAt IS NULL');

    if (search) {
      queryBuilder.andWhere(
        '(link.name LIKE :search OR link.url LIKE :search OR link.slug LIKE :search)',
        { search: `%${search}%` },
      );
    }

    const skip =
      ((page ? Number(page) : 1) - 1) * (pageSize ? Number(pageSize) : 20);
    queryBuilder.skip(skip).take(pageSize ? Number(pageSize) : 20);
    queryBuilder.orderBy('link.name', 'ASC');

    const [data, count] = await queryBuilder.getManyAndCount();

    return {
      data,
      count,
      page: page ? Number(page) : 1,
      pageSize: pageSize ? Number(pageSize) : 20,
      search,
    };
  }

  @ApiOperation({ summary: '获取团队像素列表' })
  @Get(':teamId/pixels')
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'pageSize', required: false, type: Number })
  @ApiQuery({ name: 'search', required: false, type: String })
  async getTeamPixels(
    @Param('teamId') teamId: string,
    @Query('page') page?: number,
    @Query('pageSize') pageSize?: number,
    @Query('search') search?: string,
    @CurrentUser() user?: any,
  ) {
    if (!(await this.teamsService.canViewTeam(user, teamId))) {
      throw new ForbiddenException();
    }

    const queryBuilder = this.pixelRepository.createQueryBuilder('pixel');
    queryBuilder
      .where('pixel.teamId = :teamId', { teamId })
      .andWhere('pixel.deletedAt IS NULL');

    if (search) {
      queryBuilder.andWhere(
        '(pixel.name LIKE :search OR pixel.slug LIKE :search)',
        {
          search: `%${search}%`,
        },
      );
    }

    const skip =
      ((page ? Number(page) : 1) - 1) * (pageSize ? Number(pageSize) : 20);
    queryBuilder.skip(skip).take(pageSize ? Number(pageSize) : 20);
    queryBuilder.orderBy('pixel.name', 'ASC');

    const [data, count] = await queryBuilder.getManyAndCount();

    return {
      data,
      count,
      page: page ? Number(page) : 1,
      pageSize: pageSize ? Number(pageSize) : 20,
      search,
    };
  }

  @ApiOperation({ summary: '更新团队信息' })
  @Put(':teamId')
  async update(
    @Param('teamId') teamId: string,
    @Body() updateTeamDto: UpdateTeamDto,
    @CurrentUser() user?: any,
  ) {
    if (!(await this.teamsService.canUpdateTeam(user, teamId))) {
      throw new ForbiddenException(
        'You must be the owner/manager of this team.',
      );
    }

    return this.teamsService.update(teamId, updateTeamDto);
  }

  @ApiOperation({ summary: '更新团队信息（POST方法，兼容原项目）' })
  @Post(':teamId')
  async updateByPost(
    @Param('teamId') teamId: string,
    @Body() updateTeamDto: UpdateTeamDto,
    @CurrentUser() user?: any,
  ) {
    if (!(await this.teamsService.canUpdateTeam(user, teamId))) {
      throw new ForbiddenException(
        'You must be the owner/manager of this team.',
      );
    }

    return this.teamsService.update(teamId, updateTeamDto);
  }

  @ApiOperation({ summary: '删除团队' })
  @Delete(':teamId')
  async delete(@Param('teamId') teamId: string, @CurrentUser() user?: any) {
    if (!(await this.teamsService.canDeleteTeam(user, teamId))) {
      throw new ForbiddenException(
        'You do not have permission to delete this team.',
      );
    }

    await this.teamsService.delete(teamId);
    return { message: 'Team deleted successfully' };
  }

  @ApiOperation({ summary: '获取单个团队信息' })
  @Get(':teamId')
  async findOne(@Param('teamId') teamId: string, @CurrentUser() user?: any) {
    if (!(await this.teamsService.canViewTeam(user, teamId))) {
      throw new ForbiddenException('You must be a member of this team.');
    }

    return this.teamsService.findOne(teamId, true);
  }
}
