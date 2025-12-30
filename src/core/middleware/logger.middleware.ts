/**
 * @file 日志中间件
 */

import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response } from 'express';
import * as moment from 'moment';

const timestamp = moment().format('YYYY-MM-DD HH:mm:ss');
@Injectable()
export class LoggerMiddleware implements NestMiddleware {
  // req：请求参数
  // res：响应参数
  // next：执行下一个中件间
  use(req: Request, res: Response, next: () => void) {
    const { method, path } = req;
    console.log(`[${timestamp}] ===日志中间件===, ${method}, ${path}`);
    next();
  }
}
