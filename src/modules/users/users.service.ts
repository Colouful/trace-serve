import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
  Inject,
  forwardRef,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, DataSource, In } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { User } from '../../entities/user.entity';
import { Website } from '../../entities/website.entity';
import { Team } from '../../entities/team.entity';
import { TeamUser } from '../../entities/team-user.entity';
import { Report } from '../../entities/report.entity';
import { EventData } from '../../entities/event-data.entity';
import { SessionData } from '../../entities/session-data.entity';
import { WebsiteEvent } from '../../entities/website-event.entity';
import { Session } from '../../entities/session.entity';
import { Revenue } from '../../entities/revenue.entity';
import { ROLES } from '../../constant/Roles';
import { uuid } from '../../common/utils/uuid.util';
import { PermissionsService } from '../../common/services/permissions.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { ChangePasswordDto } from './dto/change-password.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Website)
    private websiteRepository: Repository<Website>,
    @InjectRepository(Team)
    private teamRepository: Repository<Team>,
    @InjectRepository(TeamUser)
    private teamUserRepository: Repository<TeamUser>,
    @InjectRepository(Report)
    private reportRepository: Repository<Report>,
    private dataSource: DataSource,
    @Inject(forwardRef(() => PermissionsService))
    private permissionsService: PermissionsService,
  ) {}

  async findAll(
    page: number = 1,
    pageSize: number = 20,
    search?: string,
    orderBy: string = 'createdAt',
    sortDescending: boolean = true,
  ) {
    const queryBuilder = this.userRepository.createQueryBuilder('user');

    if (search) {
      queryBuilder.where('user.username LIKE :search', {
        search: `%${search}%`,
      });
    }

    queryBuilder.andWhere('user.deletedAt IS NULL');

    // 添加网站数量统计（使用 loadRelationCountAndMap）
    queryBuilder.loadRelationCountAndMap(
      'user.websiteCount',
      'user.websites',
      'website',
      (qb) => qb.where('website.deletedAt IS NULL'),
    );

    const skip = (page - 1) * pageSize;
    queryBuilder.skip(skip).take(pageSize);

    if (orderBy) {
      queryBuilder.orderBy(`user.${orderBy}`, sortDescending ? 'DESC' : 'ASC');
    }

    const [data, count] = await queryBuilder.getManyAndCount();

    // 将 websiteCount 转换为 _count 格式
    const dataWithCount = data.map((user: any) => ({
      ...user,
      _count: {
        websites: user.websiteCount ?? 0,
      },
    }));

    return {
      data: dataWithCount,
      count,
      page,
      pageSize,
      orderBy,
      sortDescending,
      search,
    };
  }

  async findOne(userId: string, includePassword: boolean = false) {
    const selectFields: (keyof User)[] = [
      'id',
      'username',
      'role',
      'createdAt',
    ];
    if (includePassword) {
      selectFields.push('password');
    }

    const user = await this.userRepository.findOne({
      where: { id: userId, deletedAt: null },
      select: selectFields,
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async findByUsername(
    username: string,
    includePassword: boolean = false,
    showDeleted: boolean = false,
  ) {
    const where: any = { username };
    if (!showDeleted) {
      where.deletedAt = null;
    }

    const selectFields: (keyof User)[] = [
      'id',
      'username',
      'role',
      'createdAt',
    ];
    if (includePassword) {
      selectFields.push('password');
    }

    return this.userRepository.findOne({
      where,
      select: selectFields,
    });
  }

  async create(createUserDto: CreateUserDto, currentUser: any) {
    const existingUser = await this.findByUsername(
      createUserDto.username,
      false,
      true,
    );

    if (existingUser) {
      throw new BadRequestException('User already exists');
    }

    // 验证只有管理员可以创建管理员用户
    const requestedRole = createUserDto.role || ROLES.USER;
    if (requestedRole === ROLES.ADMIN) {
      if (!currentUser || !currentUser.isAdmin) {
        throw new ForbiddenException('只有管理员可以创建管理员用户');
      }
    }

    const user = this.userRepository.create({
      id: createUserDto.id || uuid(),
      username: createUserDto.username,
      password: bcrypt.hashSync(createUserDto.password, 10),
      role: requestedRole,
    });

    const saved = await this.userRepository.save(user);
    const { password, ...result } = saved;
    return result;
  }

  async update(userId: string, updateUserDto: UpdateUserDto, currentUser: any) {
    if (!currentUser) {
      throw new ForbiddenException('未授权访问');
    }

    const user = await this.findOne(userId);

    // 防止用户修改自己的权限（权限提升漏洞）
    const isUpdatingSelf =
      (currentUser.userId && currentUser.userId === userId) ||
      (currentUser.id && currentUser.id === userId);

    // 禁止用户修改自己的角色
    if (isUpdatingSelf && updateUserDto.role) {
      throw new ForbiddenException('您不能修改自己的角色!');
    }

    // 禁止非管理员用户修改自己的用户名
    if (isUpdatingSelf && updateUserDto.username && !currentUser.isAdmin) {
      throw new ForbiddenException('您不能修改自己的用户名!');
    }

    // 禁止通过 update 接口直接修改密码（应使用 changePassword 接口）
    // 注意：管理员也不能通过此接口修改密码，如需重置其他用户密码，应使用专门的接口
    if (updateUserDto.password) {
      throw new BadRequestException('请使用 /me/password 接口修改密码');
    }

    const data: any = {};

    // Only admin can change these fields
    if (updateUserDto.role && currentUser.isAdmin) {
      data.role = updateUserDto.role;
    }

    if (updateUserDto.username && currentUser.isAdmin) {
      // Check if username is being changed
      if (user.username !== updateUserDto.username) {
        const existingUser = await this.findByUsername(updateUserDto.username);
        if (existingUser) {
          throw new BadRequestException('User already exists');
        }
      }
      data.username = updateUserDto.username;
    }

    await this.userRepository.update(userId, data);

    return this.findOne(userId);
  }

  async changePassword(
    userId: string,
    changePasswordDto: ChangePasswordDto,
    currentUser: any,
  ) {
    if (!currentUser) {
      throw new ForbiddenException('未授权访问');
    }

    // 只能修改自己的密码
    const isChangingOwnPassword =
      (currentUser.userId && currentUser.userId === userId) ||
      (currentUser.id && currentUser.id === userId);
    if (!isChangingOwnPassword) {
      throw new ForbiddenException('您只能修改自己的密码');
    }

    const user = await this.findOne(userId, true);

    if (!bcrypt.compareSync(changePasswordDto.currentPassword, user.password)) {
      throw new BadRequestException('当前密码不正确');
    }

    const password = bcrypt.hashSync(changePasswordDto.newPassword, 10);
    await this.userRepository.update(userId, { password });

    return this.findOne(userId);
  }

  async delete(userId: string, currentUser: any) {
    if (userId === currentUser.userId) {
      throw new BadRequestException('You cannot delete yourself.');
    }

    const user = await this.findOne(userId);
    const websites = await this.websiteRepository.find({
      where: { userId },
    });

    const websiteIds = websites.map((w) => w.id);

    const teams = await this.teamRepository
      .createQueryBuilder('team')
      .innerJoin('team.members', 'member')
      .where('member.userId = :userId', { userId })
      .andWhere('member.role = :role', { role: ROLES.TEAM_OWNER })
      .getMany();

    const teamIds = teams.map((t) => t.id);
    const cloudMode = process.env.CLOUD_MODE === 'true';

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      if (cloudMode) {
        // Cloud mode: soft delete
        if (websiteIds.length > 0) {
          await queryRunner.manager.update(
            Website,
            { id: In(websiteIds) },
            { deletedAt: new Date() },
          );
        }
        await queryRunner.manager.update(
          User,
          { id: userId },
          {
            username: uuid(),
            deletedAt: new Date(),
          },
        );
      } else {
        // Regular mode: hard delete
        if (websiteIds.length > 0) {
          await queryRunner.manager.delete(EventData, {
            websiteId: In(websiteIds),
          });
          await queryRunner.manager.delete(SessionData, {
            websiteId: In(websiteIds),
          });
          await queryRunner.manager.delete(WebsiteEvent, {
            websiteId: In(websiteIds),
          });
          await queryRunner.manager.delete(Session, {
            websiteId: In(websiteIds),
          });
        }

        // Delete team users - either in teams owned by user, or user's own team memberships
        if (teamIds.length > 0) {
          await queryRunner.manager
            .createQueryBuilder()
            .delete()
            .from(TeamUser)
            .where('teamId IN (:...teamIds) OR userId = :userId', {
              teamIds,
              userId,
            })
            .execute();
        } else {
          await queryRunner.manager.delete(TeamUser, { userId });
        }

        if (teamIds.length > 0) {
          await queryRunner.manager.delete(Team, { id: In(teamIds) });
        }

        if (websiteIds.length > 0) {
          await queryRunner.manager
            .createQueryBuilder()
            .delete()
            .from(Report)
            .where('websiteId IN (:...websiteIds) OR userId = :userId', {
              websiteIds,
              userId,
            })
            .execute();
        } else {
          await queryRunner.manager.delete(Report, { userId });
        }

        if (websiteIds.length > 0) {
          await queryRunner.manager.delete(Website, { id: In(websiteIds) });
        }
        await queryRunner.manager.delete(User, { id: userId });
      }

      await queryRunner.commitTransaction();
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async canCreateUser(user: any): Promise<boolean> {
    return this.permissionsService.canCreateUser({
      id: user.userId,
      role: user.role,
      isAdmin: user.isAdmin,
    });
  }

  async canViewUser(user: any, viewedUserId: string): Promise<boolean> {
    return this.permissionsService.canViewUser(
      { id: user.userId, role: user.role, isAdmin: user.isAdmin },
      viewedUserId,
    );
  }

  async canViewUsers(user: any): Promise<boolean> {
    return this.permissionsService.canViewUsers({
      id: user.userId,
      role: user.role,
      isAdmin: user.isAdmin,
    });
  }

  async canUpdateUser(user: any, viewedUserId: string): Promise<boolean> {
    return this.permissionsService.canUpdateUser(
      { id: user.userId, role: user.role, isAdmin: user.isAdmin },
      viewedUserId,
    );
  }

  async canDeleteUser(user: any): Promise<boolean> {
    return this.permissionsService.canDeleteUser({
      id: user.userId,
      role: user.role,
      isAdmin: user.isAdmin,
    });
  }
}
