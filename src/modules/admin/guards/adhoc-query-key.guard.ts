import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Request } from 'express';

/** 即席查询接口鉴权：校验请求头 X-Adhoc-Query-Key 与配置 ADHOC_QUERY_SECRET 一致，脱离登录环境使用 */
@Injectable()
export class AdhocQueryKeyGuard implements CanActivate {
  constructor(private readonly configService: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const key = request.headers['x-adhoc-query-key'] as string | undefined;
    const secret = this.configService.get<string>('ADHOC_QUERY_SECRET');

    if (!secret) {
      throw new UnauthorizedException('即席查询未配置 ADHOC_QUERY_SECRET');
    }
    if (!key || key !== secret) {
      throw new UnauthorizedException('即席查询密钥无效');
    }
    return true;
  }
}
