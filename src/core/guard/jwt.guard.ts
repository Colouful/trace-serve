/**
 * @desc 将AuthGuard('jwt')单个接口守卫升级为当前类
 * 实现全局注册鉴权守卫
 */

import {
  ExecutionContext,
  UnauthorizedException,
  Logger,
  Injectable,
  Inject,
  Optional,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Reflector } from '@nestjs/core';
import * as jwt from 'jsonwebtoken';
import * as ApiWriteList from '../../constant/ApiWriteList';
import { IS_PUBLIC_KEY } from '../../common/public.decorator';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  private readonly logger = new Logger(JwtAuthGuard.name);
  public requestUrl = '';
  private request: any = null;
  private reflector: Reflector;

  constructor(@Optional() @Inject(Reflector) reflector?: Reflector) {
    super();
    // Reflector 是 NestJS 核心提供的，如果没有注入则创建一个实例
    this.reflector = reflector || new Reflector();
  }

  getRequest(context: ExecutionContext) {
    const ctx = context.switchToHttp();
    const request = ctx.getRequest();
    this.requestUrl = request.url;
    this.request = request;

    // 详细的调试日志：检查Authorization头
    const authHeader = request.headers?.authorization;
    const allHeaders = request.headers || {};

    this.logger.log(`=== JWT Guard Debug ===`);
    this.logger.log(`Request URL: ${this.requestUrl}`);
    this.logger.log(`Request Method: ${request.method}`);
    this.logger.log(`All Headers Keys: ${Object.keys(allHeaders).join(', ')}`);
    this.logger.log(
      `Authorization header: ${authHeader ? 'Present' : 'Missing'}`,
    );

    if (authHeader) {
      this.logger.log(`Authorization header value: ${authHeader}`);
      this.logger.log(`Authorization header length: ${authHeader.length}`);
      this.logger.log(
        `Authorization header starts with Bearer: ${authHeader.startsWith('Bearer ')}`,
      );

      if (authHeader.startsWith('Bearer ')) {
        const token = authHeader.substring(7);
        this.logger.log(`Token length: ${token.length}`);
        this.logger.log(`Token preview: ${token.substring(0, 20)}...`);
      } else {
        this.logger.warn(`Authorization header does NOT start with 'Bearer '`);
      }
    } else {
      this.logger.warn(`Authorization header is MISSING`);
      this.logger.warn(
        `Available headers: ${JSON.stringify(Object.keys(allHeaders))}`,
      );
    }
    this.logger.log(`=== End JWT Guard Debug ===`);

    return request;
  }

  canActivate(context: ExecutionContext): boolean | Promise<boolean> {
    // 检查是否有 @Public() 装饰器
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    return super.canActivate(context) as boolean | Promise<boolean>;
  }

  handleRequest<User>(err, user: User, info: any, context?: ExecutionContext): User {
    // 检查是否有 @Public() 装饰器
    if (context) {
      const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
        context.getHandler(),
        context.getClass(),
      ]);

      if (isPublic) {
        return {} as User;
      }
    }

    // 判断：当前接口是否需要跳过全局JWT鉴权守卫
    // 为了放置接口后面带url参数，我们处理一下，根据?分割，拿到第一个
    const url = this.requestUrl.split('?')[0];

    // 检查精确匹配
    if (ApiWriteList.JWT_IGNORE_LIST.includes(url)) {
      this.logger.debug(`Skipping JWT auth for URL: ${url}`);
      return {} as User;
    }

    // 检查路径参数匹配（例如 /api/share/:shareId 匹配 /api/share/xxx）
    const shouldSkip = ApiWriteList.JWT_IGNORE_LIST.some((ignorePath) => {
      // 将忽略路径中的 :param 替换为正则表达式
      const pattern = ignorePath.replace(/:[^/]+/g, '[^/]+');
      const regex = new RegExp(`^${pattern}$`);
      return regex.test(url);
    });

    if (shouldSkip) {
      this.logger.debug(`Skipping JWT auth for URL: ${url} (matched pattern)`);
      return {} as User;
    }

    // 尝试解析 shareToken（x-umami-share-token header）
    let shareToken: { websiteId?: string } | null = null;
    if (this.request) {
      const shareTokenHeader =
        this.request.headers?.['x-umami-share-token'] ||
        this.request.headers?.['X-Umami-Share-Token'];
      if (shareTokenHeader) {
        try {
          // 从环境变量或默认值获取 JWT_SECRET
          const secret = process.env.JWT_SECRET || 'your-secret-key';
          const decoded = jwt.verify(shareTokenHeader, secret) as any;
          if (decoded && decoded.websiteId) {
            shareToken = { websiteId: decoded.websiteId };
            this.logger.debug(
              `ShareToken found: websiteId=${decoded.websiteId}`,
            );
          }
        } catch (e: any) {
          this.logger.debug(`Failed to parse shareToken: ${e?.message || e}`);
        }
      }
    }

    // 如果有 shareToken，允许访问（即使没有 user）
    if (shareToken) {
      this.logger.debug(`Allowing access with shareToken for URL: ${url}`);
      return {
        shareToken,
      } as User;
    }

    if (err) {
      this.logger.error(`JWT Auth Error: ${err.message || err}`);
      this.logger.error(`JWT Auth Error details: ${JSON.stringify(err)}`);
      throw new UnauthorizedException('');
    }

    if (info) {
      this.logger.warn(`JWT Auth Info: ${JSON.stringify(info)}`);
    }

    if (!user) {
      this.logger.warn(`JWT Auth Failed: No user found for URL: ${url}`);
      this.logger.warn(
        `JWT Auth Failed: err=${err}, info=${JSON.stringify(info)}`,
      );
      throw new UnauthorizedException('');
    }

    // 确保user对象包含isAdmin属性和shareToken
    const userWithAdmin = {
      ...user,
      isAdmin: (user as any)?.role === 'admin',
      shareToken,
    };

    this.logger.debug(
      `JWT Auth Success: User ID ${(user as any)?.userId}, Role: ${(user as any)?.role}`,
    );
    return userWithAdmin as User;
  }
}
