import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import * as fs from 'fs';
import * as path from 'path';
import * as moment from 'moment';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger('HTTP');
  private logPath = path.join(process.cwd(), 'logs');

  constructor() {
    if (!fs.existsSync(this.logPath)) {
      fs.mkdirSync(this.logPath, { recursive: true });
    }
  }

  private formatLogContent(content: any): string {
    const { timestamp, method, url, ip, body, response, duration } = content;

    // 获取查询参数
    const queryString = url.split('?')[1];
    const query = queryString
      ? Object.fromEntries(new URLSearchParams(queryString))
      : {};

    // 过滤敏感信息
    const safeBody = { ...body };
    ['password', 'token', 'secret'].forEach((key) => {
      if (key in safeBody) delete safeBody[key];
    });

    // 安全地序列化对象，避免循环引用
    const safeStringify = (obj: any): string => {
      try {
        const seen = new WeakSet();
        return JSON.stringify(
          obj,
          (key, value) => {
            if (typeof value === 'object' && value !== null) {
              if (seen.has(value)) {
                return '[Circular]';
              }
              seen.add(value);
            }
            // 过滤掉 Socket 等复杂对象
            if (value && typeof value === 'object' && value.constructor) {
              const constructorName = value.constructor.name;
              if (
                [
                  'Socket',
                  'Server',
                  'IncomingMessage',
                  'ServerResponse',
                ].includes(constructorName)
              ) {
                return `[${constructorName}]`;
              }
            }
            return value;
          },
          2,
        );
      } catch (error) {
        return `[Stringify Error: ${error.message}]`;
      }
    };

    // 构建日志内容
    const header = `[${timestamp}] ${method} ${url}\nIP: ${ip}\n`;
    const params = Object.keys(query).length
      ? `Query参数:\n${safeStringify(query)}\n`
      : '';
    const bodyContent = Object.keys(safeBody).length
      ? `请求体:\n${safeStringify(safeBody)}\n`
      : '';
    const responseContent = response
      ? `响应内容:\n${safeStringify(response)}\n`
      : '';
    const durationContent =
      duration !== undefined ? `处理时间: ${duration}ms\n` : '';

    return `${header}${params}${bodyContent}${responseContent}${durationContent}${'='.repeat(80)}\n`;
  }

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const { method, url, body } = request;
    const now = Date.now();
    const timestamp = moment().format('YYYY-MM-DD HH:mm:ss.SSS');

    const ip =
      request.ip ||
      request.connection?.remoteAddress ||
      request.socket?.remoteAddress ||
      request.headers['x-forwarded-for']?.split(',')[0] ||
      'unknown';

    return next.handle().pipe(
      map((response) => {
        const duration = Date.now() - now;
        const logContent = {
          timestamp,
          method,
          url,
          body,
          ip,
          userAgent: request.headers['user-agent'] || 'unknown',
          response,
          duration,
        };

        const logFileName = `${moment().format('YYYY-MM-DD')}.log`;
        const logFilePath = path.join(this.logPath, logFileName);

        fs.appendFileSync(
          logFilePath,
          this.formatLogContent(logContent),
          'utf8',
        );
        this.logger.log(`${method} ${url} ${duration}ms - IP: ${ip}`);

        return response;
      }),
    );
  }
}
