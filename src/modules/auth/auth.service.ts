import {
  Injectable,
  UnauthorizedException,
  HttpException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcryptjs';
import axios, { AxiosRequestConfig } from 'axios';
import { User } from '../../entities/user.entity';
import { TeamUser } from '../../entities/team-user.entity';
import { ROLES } from '../../constant/Roles';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(TeamUser)
    private teamUserRepository: Repository<TeamUser>,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  async validateUser(username: string, password: string): Promise<any> {
    const user = await this.userRepository.findOne({
      where: { username, deletedAt: null },
      select: ['id', 'username', 'password', 'role', 'createdAt'],
    });

    if (!user) {
      return null;
    }

    const isPasswordValid = bcrypt.compareSync(password, user.password);
    if (!isPasswordValid) {
      return null;
    }

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password: _password, ...result } = user;
    return result;
  }

  async login(user: any) {
    const payload = { userId: user.id, role: user.role };
    const token = this.jwtService.sign(payload);

    // 获取用户的所有团队
    const teams = await this.teamUserRepository.find({
      where: { userId: user.id },
      relations: ['team'],
    });

    return {
      token,
      user: {
        id: user.id,
        username: user.username,
        role: user.role,
        createdAt: user.createdAt,
        isAdmin: user.role === ROLES.ADMIN,
        teams: teams.map((tu) => ({
          id: tu.team.id,
          name: tu.team.name,
          role: tu.role,
        })),
      },
    };
  }

  async verify(userId: string) {
    const user = await this.userRepository.findOne({
      where: { id: userId, deletedAt: null },
      select: ['id', 'username', 'role', 'createdAt'],
    });

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    const teams = await this.teamUserRepository.find({
      where: { userId: user.id },
      relations: ['team'],
    });

    return {
      ...user,
      isAdmin: user.role === ROLES.ADMIN,
      teams: teams.map((tu) => ({
        id: tu.team.id,
        name: tu.team.name,
        role: tu.role,
      })),
    };
  }

  /**
   * 免密登录（CAS ticket 验证）
   * 使用环境变量 CAS_LOGIN_URL 作为第三方服务地址，携带 ticket 进行验证
   * @param ticket CAS返回的ticket
   */
  async passwordlessLoginByTicket(ticket: string) {
    if (!ticket) {
      throw new HttpException('缺少 ticket', 200);
    }

    const casUrl = this.configService.get<string>('CAS_LOGIN_URL');
    if (!casUrl) {
      throw new HttpException('CAS_LOGIN_URL 未配置', 500);
    }

    const requestConfig: AxiosRequestConfig = {
      params: { ticket },
      timeout: 15000,
    };

    try {
      const response = await axios.get(casUrl, requestConfig);
      const data = response?.data ?? {};

      // 判断第三方返回
      if (data?.status !== 'success') {
        throw new HttpException(
          `CAS 登录失败: ${(data?.msg || '未授权').toString()}`,
          200,
        );
      }

      // 字段映射：CAS 返回的字段 -> 本地 user 表字段
      const username: string = data?.username;
      // CAS 角色映射：优先使用 role_code，如果没有则使用 role，最后默认使用 USER
      // 注意：CAS 返回的角色可能需要映射到系统角色（如 'admin' -> 'admin', 'User' -> 'user'）
      const casRole: string = data?.role_code || data?.role || '';
      let role: string = ROLES.USER; // 默认角色为普通用户

      // 如果 CAS 返回了角色，尝试映射到系统角色
      if (casRole) {
        const normalizedRole = casRole.toLowerCase().trim();
        // 角色映射：将 CAS 返回的角色映射到系统角色
        if (normalizedRole === 'admin' || normalizedRole === 'administrator') {
          role = ROLES.ADMIN;
        } else if (normalizedRole === 'user' || normalizedRole === '普通用户') {
          role = ROLES.USER;
        } else if (
          normalizedRole === 'view-only' ||
          normalizedRole === 'viewonly' ||
          normalizedRole === '只读用户'
        ) {
          role = ROLES.VIEW_ONLY;
        } else {
          // 如果角色不在映射表中，默认使用 USER
          role = ROLES.USER;
        }
      }

      const casUserId: string = String(data?.user_id || data?.pro_id || '');
      const displayName: string = data?.name || data?.display_name || '';

      if (!username) {
        throw new HttpException('CAS 登录失败: 缺少账号信息', 200);
      }

      // 查询或创建/更新用户
      let user: User | null;
      try {
        user = await this.userRepository.findOne({
          where: { username, deletedAt: null },
        });
      } catch {
        user = null;
      }

      if (!user) {
        // 用户不存在则创建
        const defaultPassword = await bcrypt.hash('123456', 10);
        const { uuid } = await import('../../common/utils/uuid.util');
        user = this.userRepository.create({
          id: casUserId || uuid(),
          username,
          password: defaultPassword,
          role,
          displayName: displayName || username,
          createdAt: new Date(),
        });
        user = await this.userRepository.save(user);
      } else {
        // 用户已存在，同步更新用户信息（确保本地数据与 CAS 保持一致）
        // 注意：只更新可能变化的字段，不更新密码和创建时间
        const updateData: Partial<User> = {};

        // 如果 CAS 返回了 role，且与本地不一致，则更新
        if (role && user.role !== role) {
          updateData.role = role;
        }

        // 如果 CAS 返回了 displayName，且与本地不一致，则更新
        if (displayName && user.displayName !== displayName) {
          updateData.displayName = displayName;
        }

        // 如果有需要更新的字段，执行更新
        if (Object.keys(updateData).length > 0) {
          await this.userRepository.update({ id: user.id }, updateData);
          // 重新查询以获取最新数据
          user = await this.userRepository.findOne({
            where: { id: user.id },
          });
        }
      }

      // 走现有登录流程（生成token、返回用户信息）
      const loginResult = await this.login(user);

      // 返回格式与前端期望一致：{ token, userInfo }
      return {
        token: loginResult.token,
        userInfo: loginResult.user,
      };
    } catch (error) {
      const errMsg = (
        error?.response?.data?.message ||
        error?.message ||
        '请求失败'
      ).toString();
      throw new HttpException(`CAS 登录失败: ${errMsg}`, 200);
    }
  }
}
