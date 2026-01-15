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
    // 如果还没有设置，则设置请求信息
    if (!this.requestUrl) {
      this.requestUrl = request.url;
      this.request = request;
    }
    return request;
  }

  canActivate(context: ExecutionContext): boolean | Promise<boolean> {
    // 先获取请求URL，用于检查白名单
    const ctx = context.switchToHttp();
    const request = ctx.getRequest();
    this.requestUrl = request.url;
    this.request = request;
    
    // 规范化URL：移除查询参数和尾部斜杠
    let url = this.requestUrl.split('?')[0];
    url = url.endsWith('/') && url.length > 1 ? url.slice(0, -1) : url;
    
    // 检查是否有 @Public() 装饰器
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      this.logger.log(`[JwtAuthGuard] Public route detected, skipping JWT auth: ${url}`);
      // 对于公开路由，直接返回 true，不执行 JWT 验证
      return true;
    }

    // 检查URL是否在白名单中（精确匹配）
    if (ApiWriteList.JWT_IGNORE_LIST.includes(url)) {
      this.logger.log(`[JwtAuthGuard] URL in ignore list, skipping JWT auth: ${url}`);
      return true;
    }

    // 检查路径参数匹配（例如 /api/share/:shareId 匹配 /api/share/xxx）
    const shouldSkip = ApiWriteList.JWT_IGNORE_LIST.some((ignorePath) => {
      const pattern = ignorePath.replace(/:[^/]+/g, '[^/]+');
      const regex = new RegExp(`^${pattern}$`);
      return regex.test(url);
    });

    if (shouldSkip) {
      this.logger.log(`[JwtAuthGuard] URL matches ignore pattern, skipping JWT auth: ${url}`);
      return true;
    }

    this.logger.debug(`[JwtAuthGuard] JWT authentication required for: ${url}`);
    return super.canActivate(context) as boolean | Promise<boolean>;
  }

  handleRequest<User>(
    err,
    user: User,
    info: any,
    context?: ExecutionContext,
  ): User {
    // 规范化URL：移除查询参数和尾部斜杠
    let url = this.requestUrl.split('?')[0];
    url = url.endsWith('/') && url.length > 1 ? url.slice(0, -1) : url;
    
    // 检查是否有 @Public() 装饰器
    if (context) {
      const isPublic = this.reflector.getAllAndOverride<boolean>(
        IS_PUBLIC_KEY,
        [context.getHandler(), context.getClass()],
      );

      if (isPublic) {
        this.logger.log(`[JwtAuthGuard] Public route in handleRequest, returning empty user: ${url}`);
        // 对于公开路由，返回空对象，不进行 JWT 验证
        return {} as User;
      }
    }

    // 判断：当前接口是否需要跳过全局JWT鉴权守卫
    // 检查精确匹配
    if (ApiWriteList.JWT_IGNORE_LIST.includes(url)) {
      this.logger.log(`[JwtAuthGuard] URL in ignore list (handleRequest), returning empty user: ${url}`);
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
      this.logger.log(`[JwtAuthGuard] URL matches ignore pattern (handleRequest), returning empty user: ${url}`);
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
          }
        } catch (e: any) {
          // Failed to parse shareToken, ignore
        }
      }
    }

    // 如果有 shareToken，允许访问（即使没有 user）
    if (shareToken) {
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

    return userWithAdmin as User;
  }
}
