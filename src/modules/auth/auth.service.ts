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
      // CAS 返回的 role_code 直接使用，对应系统角色：admin、user、view-only
      // 如果 CAS 没有返回 role_code 或 role_code 不在系统支持的角色列表中，默认使用 user
      const casRoleCode: string = data?.role_code || '';
      let role: string = ROLES.USER; // 默认角色为普通用户

      // 如果 CAS 返回了 role_code，验证是否为系统支持的角色
      if (casRoleCode) {
        const normalizedRole = casRoleCode.toLowerCase().trim();
        // 系统支持的用户级角色：admin、user、view-only
        if (normalizedRole === 'admin') {
          role = ROLES.ADMIN;
        } else if (normalizedRole === 'user') {
          role = ROLES.USER;
        } else if (
          normalizedRole === 'view-only' ||
          normalizedRole === 'viewonly'
        ) {
          role = ROLES.VIEW_ONLY;
        } else {
          // 如果 CAS 返回的角色不在系统支持的角色列表中，默认使用 USER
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
        // 用户已存在，每次登录都同步更新用户信息（确保本地数据与 CAS 保持一致）
        // 注意：只更新可能变化的字段，不更新密码和创建时间
        const updateData: Partial<User> = {};

        // 每次登录都同步更新角色（CAS 返回的 role_code）
        // 即使角色相同也更新，确保权限信息始终与 CAS 同步
        updateData.role = role;

        // 如果 CAS 返回了 displayName，且与本地不一致，则更新
        if (displayName && user.displayName !== displayName) {
          updateData.displayName = displayName;
        }

        // 执行更新（每次登录都会更新角色信息）
        await this.userRepository.update({ id: user.id }, updateData);
        // 重新查询以获取最新数据
        user = await this.userRepository.findOne({
          where: { id: user.id },
        });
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
