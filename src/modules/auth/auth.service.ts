import {
  Injectable,
  UnauthorizedException,
  HttpException,
  BadRequestException,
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
import { ToolsCaptcha } from '../../common/captcha';
import { RedisCacheService } from '../../redis/redis-cache.service';
import {
  RedisPrefixCaptcha,
  RedisPrefixLoginFailCount,
  RedisPrefixLoginBanned,
} from '../../constant/RedisKeyPrefix';
import {
  CAPCODE_FIRST_SET_TIME,
  LOGIN_BANNED_TIME,
  MAX_LOGIN_FAIL_COUNT,
} from '../../constant/LengthOfTime';
import { uuid } from '../../common/utils/uuid.util';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(TeamUser)
    private teamUserRepository: Repository<TeamUser>,
    private jwtService: JwtService,
    private configService: ConfigService,
    private toolsCaptcha: ToolsCaptcha,
    private redisCacheService: RedisCacheService,
  ) {}

  /**
   * 生成验证码
   * @returns 返回验证码SVG和验证码ID
   */
  async generateCaptcha() {
    const captcha = await this.toolsCaptcha.captchaFun(4);
    const captchaId = uuid();
    const captchaKey = `${RedisPrefixCaptcha}${captchaId}`;

    // 将验证码答案存储到Redis，设置过期时间
    await this.redisCacheService.cacheSet(
      captchaKey,
      captcha.text.toLowerCase(),
      CAPCODE_FIRST_SET_TIME,
    );

    return {
      captchaId,
      svg: captcha.data,
    };
  }

  /**
   * 验证验证码
   * @param captchaId 验证码ID
   * @param captcha 用户输入的验证码
   */
  async verifyCaptcha(captchaId: string, captcha: string) {
    if (!captchaId || !captcha) {
      throw new BadRequestException('验证码ID和验证码不能为空');
    }

    const captchaKey = `${RedisPrefixCaptcha}${captchaId}`;
    const storedCaptcha = await this.redisCacheService.cacheGet(captchaKey);

    if (!storedCaptcha) {
      throw new BadRequestException('验证码已过期，请重新获取');
    }

    if (storedCaptcha.toLowerCase() !== captcha.toLowerCase()) {
      throw new BadRequestException('验证码错误');
    }

    // 验证成功后删除验证码
    await this.redisCacheService.cacheDel(captchaKey);
  }

  /**
   * 检查用户是否被禁止登录
   * @param username 用户名
   * @throws BadRequestException 如果用户被禁止登录
   */
  async checkLoginBanned(username: string) {
    const bannedKey = `${RedisPrefixLoginBanned}${username}`;
    const banned = await this.redisCacheService.cacheGet(bannedKey);

    if (banned) {
      throw new BadRequestException(
        '由于连续多次密码错误，您的账号已被禁止登录2小时，请稍后再试',
      );
    }
  }

  /**
   * 获取当前登录失败次数
   * @param username 用户名
   * @returns 失败次数，如果不存在则返回0
   */
  async getLoginFailureCount(username: string): Promise<number> {
    const failCountKey = `${RedisPrefixLoginFailCount}${username}`;
    const currentCount = await this.redisCacheService.cacheGet(failCountKey);
    return currentCount ? parseInt(currentCount, 10) : 0;
  }

  /**
   * 记录登录失败
   * @param username 用户名
   * @returns 新的失败次数
   */
  async recordLoginFailure(username: string): Promise<number> {
    const failCountKey = `${RedisPrefixLoginFailCount}${username}`;
    const currentCount = await this.redisCacheService.cacheGet(failCountKey);

    let newCount = 1;
    if (currentCount) {
      newCount = parseInt(currentCount, 10) + 1;
    }

    // 更新失败次数，设置过期时间为禁止登录时长（2小时）
    await this.redisCacheService.cacheSet(
      failCountKey,
      newCount.toString(),
      LOGIN_BANNED_TIME,
    );

    // 如果达到最大失败次数，设置禁止登录标记
    if (newCount >= MAX_LOGIN_FAIL_COUNT) {
      const bannedKey = `${RedisPrefixLoginBanned}${username}`;
      await this.redisCacheService.cacheSet(
        bannedKey,
        '1',
        LOGIN_BANNED_TIME,
      );
    }

    return newCount;
  }

  /**
   * 清除登录失败记录（登录成功时调用）
   * @param username 用户名
   */
  async clearLoginFailure(username: string) {
    const failCountKey = `${RedisPrefixLoginFailCount}${username}`;
    const bannedKey = `${RedisPrefixLoginBanned}${username}`;

    await this.redisCacheService.cacheDel(failCountKey);
    await this.redisCacheService.cacheDel(bannedKey);
  }

  async validateUser(
    username: string,
    password: string,
    recordFailure = true,
  ): Promise<{ user: any; failureCount?: number } | null> {
    const user = await this.userRepository.findOne({
      where: { username, deletedAt: null },
      select: ['id', 'username', 'password', 'role', 'createdAt'],
    });

    if (!user) {
      // 如果用户不存在，也记录失败（防止用户名枚举攻击）
      if (recordFailure) {
        const failureCount = await this.recordLoginFailure(username);
        return { user: null, failureCount };
      }
      return null;
    }

    const isPasswordValid = bcrypt.compareSync(password, user.password);
    if (!isPasswordValid) {
      // 密码错误，记录失败次数
      if (recordFailure) {
        const failureCount = await this.recordLoginFailure(username);
        return { user: null, failureCount };
      }
      return null;
    }

    // 登录成功，清除失败记录
    if (recordFailure) {
      await this.clearLoginFailure(username);
    }

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password: _password, ...result } = user;
    return { user: result };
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
