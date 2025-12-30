import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { map, Observable } from 'rxjs';

interface Response<T> {
  data: T;
}

@Injectable()
export class TransformInterceptor<T>
  implements NestInterceptor<T, Response<T>>
{
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const response = context.switchToHttp().getResponse();

    // 对于 API 请求，设置禁用缓存的响应头，避免浏览器发送 304 请求
    if (request.url && request.url.startsWith('/api/')) {
      response.setHeader(
        'Cache-Control',
        'no-cache, no-store, must-revalidate',
      );
      response.setHeader('Pragma', 'no-cache');
      response.setHeader('Expires', '0');
    }

    return next.handle().pipe(
      map((data) => {
        // console.log('===拦截器===', data);
        return {
          data: data,
          code: 0,
          message: '请求成功',
        };
      }),
    );
  }
}
