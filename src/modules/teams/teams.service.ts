import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
  Inject,
  forwardRef,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource, In } from 'typeorm';
import { Team } from '../../entities/team.entity';
import { TeamUser } from '../../entities/team-user.entity';
import { Website } from '../../entities/website.entity';
import { ROLES } from '../../constant/Roles';
import { uuid } from '../../common/utils/uuid.util';
import { getRandomChars } from '../../common/utils/generate.util';
import { PermissionsService } from '../../common/services/permissions.service';
import { CreateTeamDto } from './dto/create-team.dto';
import { UpdateTeamDto } from './dto/update-team.dto';
import { JoinTeamDto } from './dto/join-team.dto';

@Injectable()
export class TeamsService {
  private readonly logger = new Logger(TeamsService.name);

  constructor(
    @InjectRepository(Team)
    private teamRepository: Repository<Team>,
    @InjectRepository(TeamUser)
    private teamUserRepository: Repository<TeamUser>,
    @InjectRepository(Website)
    private websiteRepository: Repository<Website>,
    private dataSource: DataSource,
    @Inject(forwardRef(() => PermissionsService))
    private permissionsService: PermissionsService,
  ) {}

  async findAll(
    userId: string,
    page: number = 1,
    pageSize: number = 20,
    search?: string,
    orderBy?: string,
    sortDescending: boolean = false,
  ) {
    const queryBuilder = this.teamRepository.createQueryBuilder('team');

    queryBuilder
      .innerJoin('team.members', 'member')
      .where('member.userId = :userId', { userId })
      .andWhere('team.deletedAt IS NULL');

    if (search) {
      queryBuilder.andWhere('team.name LIKE :search', {
        search: `%${search}%`,
      });
    }

    const skip = (page - 1) * pageSize;
    queryBuilder.skip(skip).take(pageSize);

    if (orderBy) {
      queryBuilder.orderBy(`team.${orderBy}`, sortDescending ? 'DESC' : 'ASC');
    }

    queryBuilder
      .leftJoinAndSelect('team.members', 'members')
      .leftJoinAndSelect('members.user', 'user')
      .loadRelationCountAndMap(
        'team.websiteCount',
        'team.websites',
        'websites',
        (qb) => qb.where('websites.deletedAt IS NULL'),
      )
      .loadRelationCountAndMap(
        'team.memberCount',
        'team.members',
        'members',
        (qb) => qb.where('user.deletedAt IS NULL'),
      );

    const [data, count] = await queryBuilder.getManyAndCount();

    return {
      data,
      count,
      page,
      pageSize,
      orderBy,
      search,
    };
  }

  async findAllForUser(userId: string) {
    return this.teamRepository.find({
      where: {
        deletedAt: null,
        members: {
          userId,
        },
      },
      select: ['id', 'name', 'logoUrl'],
    });
  }

  async findOne(teamId: string, includeMembers: boolean = false) {
    const relations = includeMembers ? ['members', 'members.user'] : [];

    const team = await this.teamRepository.findOne({
      where: { id: teamId, deletedAt: null },
      relations,
    });

    if (!team) {
      throw new NotFoundException('Team not found');
    }

    return team;
  }

  async findByAccessCode(accessCode: string) {
    const trimmedAccessCode = accessCode?.trim() || '';

    // 尝试精确匹配
    const rawTeam = await this.teamRepository.query(
      'SELECT team_id, name, access_code, deleted_at FROM team WHERE access_code = ? AND deleted_at IS NULL',
      [trimmedAccessCode],
    );

    // 如果没找到，尝试使用 TRIM
    if (!rawTeam || rawTeam.length === 0) {
      const rawTeamTrimmed = await this.teamRepository.query(
        'SELECT team_id, name, access_code, deleted_at FROM team WHERE TRIM(access_code) = ? AND deleted_at IS NULL',
        [trimmedAccessCode],
      );
      if (rawTeamTrimmed && rawTeamTrimmed.length > 0) {
        return await this.teamRepository.findOne({
          where: { id: rawTeamTrimmed[0].team_id },
        });
      }
    }

    // 如果还没找到，尝试不区分大小写查询
    if (!rawTeam || rawTeam.length === 0) {
      const rawTeamCaseInsensitive = await this.teamRepository.query(
        'SELECT team_id, name, access_code, deleted_at FROM team WHERE UPPER(TRIM(access_code)) = UPPER(?) AND deleted_at IS NULL',
        [trimmedAccessCode],
      );
      if (rawTeamCaseInsensitive && rawTeamCaseInsensitive.length > 0) {
        return await this.teamRepository.findOne({
          where: { id: rawTeamCaseInsensitive[0].team_id },
        });
      }
    }

    // 如果找到了，返回团队
    if (rawTeam && rawTeam.length > 0) {
      const raw = rawTeam[0];
      return await this.teamRepository.findOne({
        where: { id: raw.team_id },
      });
    }

    return null;
  }

  async create(createTeamDto: CreateTeamDto, userId: string) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const team = queryRunner.manager.create(Team, {
        id: uuid(),
        name: createTeamDto.name,
        accessCode: `team_${getRandomChars(16)}`,
      });

      const savedTeam = await queryRunner.manager.save(team);

      const teamUser = queryRunner.manager.create(TeamUser, {
        id: uuid(),
        teamId: savedTeam.id,
        userId,
        role: ROLES.TEAM_OWNER,
      });

      await queryRunner.manager.save(teamUser);

      await queryRunner.commitTransaction();
      return savedTeam;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async update(teamId: string, updateTeamDto: UpdateTeamDto) {
    const team = await this.findOne(teamId);

    const data: any = {};
    if (updateTeamDto.name !== undefined) {
      data.name = updateTeamDto.name;
    }
    if (updateTeamDto.accessCode !== undefined) {
      data.accessCode = updateTeamDto.accessCode;
    }

    await this.teamRepository.update(teamId, data);
    return this.findOne(teamId);
  }

  async delete(teamId: string) {
    const team = await this.findOne(teamId);
    const cloudMode = process.env.CLOUD_MODE === 'true';

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      if (cloudMode) {
        await queryRunner.manager.update(
          Team,
          { id: teamId },
          { deletedAt: new Date() },
        );
      } else {
        await queryRunner.manager.delete(TeamUser, { teamId });
        await queryRunner.manager.delete(Team, { id: teamId });
      }

      await queryRunner.commitTransaction();
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async joinTeam(accessCode: string, userId: string) {
    const team = await this.findByAccessCode(accessCode);

    if (!team) {
      throw new NotFoundException('Team not found.');
    }

    const existingTeamUser = await this.teamUserRepository.findOne({
      where: { teamId: team.id, userId },
    });

    if (existingTeamUser) {
      throw new BadRequestException('User is already a team member.');
    }

    const teamUser = this.teamUserRepository.create({
      id: uuid(),
      teamId: team.id,
      userId,
      role: ROLES.TEAM_MEMBER,
    });

    return await this.teamUserRepository.save(teamUser);
  }

  async getTeamUser(teamId: string, userId: string) {
    return this.teamUserRepository.findOne({
      where: { teamId, userId },
    });
  }

  async canCreateTeam(user: any): Promise<boolean> {
    return this.permissionsService.canCreateTeam({
      id: user.userId,
      role: user.role,
      isAdmin: user.isAdmin,
    });
  }

  async canViewTeam(user: any, teamId: string): Promise<boolean> {
    return this.permissionsService.canViewTeam(
      { id: user.userId, role: user.role, isAdmin: user.isAdmin },
      teamId,
    );
  }

  async canUpdateTeam(user: any, teamId: string): Promise<boolean> {
    return this.permissionsService.canUpdateTeam(
      { id: user.userId, role: user.role, isAdmin: user.isAdmin },
      teamId,
    );
  }

  async canDeleteTeam(user: any, teamId: string): Promise<boolean> {
    return this.permissionsService.canDeleteTeam(
      { id: user.userId, role: user.role, isAdmin: user.isAdmin },
      teamId,
    );
  }

  async canDeleteTeamUser(
    user: any,
    teamId: string,
    removeUserId: string,
  ): Promise<boolean> {
    return this.permissionsService.canDeleteTeamUser(
      { id: user.userId, role: user.role, isAdmin: user.isAdmin },
      teamId,
      removeUserId,
    );
  }

  async getTeamUsers(
    teamId: string,
    page: number = 1,
    pageSize: number = 20,
    search?: string,
  ) {
    const queryBuilder = this.teamUserRepository.createQueryBuilder('teamUser');

    queryBuilder
      .where('teamUser.teamId = :teamId', { teamId })
      .leftJoinAndSelect('teamUser.user', 'user')
      .andWhere('user.deletedAt IS NULL');

    if (search) {
      queryBuilder.andWhere('user.username LIKE :search', {
        search: `%${search}%`,
      });
    }

    queryBuilder.orderBy('teamUser.createdAt', 'ASC');

    const skip = (page - 1) * pageSize;
    queryBuilder.skip(skip).take(pageSize);

    const [data, count] = await queryBuilder.getManyAndCount();

    return {
      data,
      count,
      page,
      pageSize,
      search,
    };
  }

  async createTeamUser(teamId: string, userId: string, role: string) {
    const existingTeamUser = await this.getTeamUser(teamId, userId);

    if (existingTeamUser) {
      throw new BadRequestException('User is already a member of the Team.');
    }

    const teamUser = this.teamUserRepository.create({
      id: uuid(),
      teamId,
      userId,
      role,
    });

    return this.teamUserRepository.save(teamUser);
  }

  async updateTeamUser(teamUserId: string, role: string) {
    await this.teamUserRepository.update(teamUserId, { role });
    return this.teamUserRepository.findOne({
      where: { id: teamUserId },
      relations: ['user'],
    });
  }

  async removeTeamUser(teamId: string, userId: string) {
    const teamUser = await this.getTeamUser(teamId, userId);

    if (!teamUser) {
      throw new BadRequestException('The User does not exists on this team.');
    }

    await this.teamUserRepository.delete({ teamId, userId });
  }

  async getTeamWebsites(
    teamId: string,
    page: number = 1,
    pageSize: number = 20,
    search?: string,
  ) {
    const queryBuilder = this.websiteRepository.createQueryBuilder('website');

    queryBuilder
      .where('website.teamId = :teamId', { teamId })
      .andWhere('website.deletedAt IS NULL');

    if (search) {
      queryBuilder.andWhere(
        '(website.name LIKE :search OR website.domain LIKE :search)',
        { search: `%${search}%` },
      );
    }

    queryBuilder.orderBy('website.name', 'ASC');

    const skip = (page - 1) * pageSize;
    queryBuilder.skip(skip).take(pageSize);

    const [data, count] = await queryBuilder.getManyAndCount();

    return {
      data,
      count,
      page,
      pageSize,
      search,
    };
  }

  async findAllForAdmin(
    page: number = 1,
    pageSize: number = 20,
    search?: string,
    orderBy: string = 'createdAt',
    sortDescending: boolean = true,
  ) {
    const queryBuilder = this.teamRepository.createQueryBuilder('team');

    if (search) {
      queryBuilder.where('team.name LIKE :search', { search: `%${search}%` });
    }

    queryBuilder.andWhere('team.deletedAt IS NULL');

    const skip = (page - 1) * pageSize;
    queryBuilder.skip(skip).take(pageSize);

    if (orderBy) {
      queryBuilder.orderBy(`team.${orderBy}`, sortDescending ? 'DESC' : 'ASC');
    }

    queryBuilder
      .leftJoinAndSelect('team.members', 'members')
      .leftJoinAndSelect('members.user', 'user')
      .loadRelationCountAndMap(
        'team.websiteCount',
        'team.websites',
        'websites',
        (qb) => qb.where('websites.deletedAt IS NULL'),
      )
      .loadRelationCountAndMap(
        'team.memberCount',
        'team.members',
        'members',
        (qb) => qb.where('user.deletedAt IS NULL'),
      );

    const [data, count] = await queryBuilder.getManyAndCount();

    // 将 websiteCount 和 memberCount 转换为 _count 格式
    const dataWithCount = data.map((team: any) => ({
      ...team,
      _count: {
        websites: team.websiteCount ?? 0,
        members: team.memberCount ?? 0,
      },
    }));

    return {
      data: dataWithCount,
      count,
      page,
      pageSize,
      orderBy,
      search,
    };
  }

  /**
   * 检查是否是最后一个owner
   * @param teamId 团队ID
   * @returns 是否是最后一个owner
   */
  async isLastOwner(teamId: string): Promise<boolean> {
    const ownerCount = await this.teamUserRepository.count({
      where: { teamId, role: ROLES.TEAM_OWNER },
    });

    return ownerCount <= 1;
  }

  /**
   * 获取团队owner数量
   * @param teamId 团队ID
   * @returns owner数量
   */
  async getOwnerCount(teamId: string): Promise<number> {
    return this.teamUserRepository.count({
      where: { teamId, role: ROLES.TEAM_OWNER },
    });
  }

  /**
   * 安全更新团队成员角色（带验证）
   * @param teamId 团队ID
   * @param userId 用户ID
   * @param newRole 新角色
   * @param operatorId 操作者ID
   * @param operatorIsAdmin 操作者是否是管理员
   */
  async safeUpdateTeamUserRole(
    teamId: string,
    userId: string,
    newRole: string,
    operatorId: string,
    operatorIsAdmin: boolean,
  ) {
    const targetUser = await this.getTeamUser(teamId, userId);
    if (!targetUser) {
      throw new NotFoundException('User not found in team');
    }

    const operatorUser = await this.getTeamUser(teamId, operatorId);

    // 角色提升检查
    if (newRole === ROLES.TEAM_OWNER && targetUser.role !== ROLES.TEAM_OWNER) {
      if (!operatorIsAdmin && operatorUser?.role !== ROLES.TEAM_OWNER) {
        throw new ForbiddenException('Only team owner can assign owner role');
      }
    }

    // 角色降级检查
    if (targetUser.role === ROLES.TEAM_OWNER && newRole !== ROLES.TEAM_OWNER) {
      const ownerCount = await this.getOwnerCount(teamId);
      if (ownerCount <= 1) {
        throw new ForbiddenException('Cannot demote the last team owner');
      }

      if (
        !operatorIsAdmin &&
        operatorUser?.role !== ROLES.TEAM_OWNER &&
        operatorId !== userId
      ) {
        throw new ForbiddenException(
          'You do not have permission to demote a team owner',
        );
      }
    }

    // 防止自我提升
    if (
      operatorId === userId &&
      newRole === ROLES.TEAM_OWNER &&
      targetUser.role !== ROLES.TEAM_OWNER &&
      !operatorIsAdmin
    ) {
      throw new ForbiddenException('You cannot promote yourself to owner');
    }

    // 执行更新
    return this.updateTeamUser(targetUser.id, newRole);
  }
}
