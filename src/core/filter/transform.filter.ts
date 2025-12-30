import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
} from '@nestjs/common';
import * as moment from 'moment';

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    const timestamp = moment().format('YYYY-MM-DD HH:mm:ss'); // 每次捕获异常时获取当前时间戳
    const ctx = host.switchToHttp(); // 获取请求上下文
    const response = ctx.getResponse(); // 获取请求上下文中的 response对象
    const request = ctx.getRequest(); // 获取请求对象
    const status = exception.getStatus(); // 获取异常状态码

    console.log(`[${timestamp}] '===status===' ${status}`);
    console.log(`[${timestamp}] '===response===' ${response}`);

    const exceptionResponse: any = exception.getResponse();
    let validMessage: string = '';

    if (typeof exceptionResponse === 'object') {
      validMessage =
        typeof exceptionResponse.message === 'string'
          ? exceptionResponse.message
          : exceptionResponse.message[0];
    }

    const message = exception.message
      ? exception.message
      : `${status >= 500 ? 'Service Error' : 'Client Error'}`;

    if (validMessage === 'Unauthorized') {
      validMessage = '未经授权的请求';
    }

    if (
      validMessage === 'ThrottlerException: Too Many Requests' ||
      message === 'ThrottlerException: Too Many Requests'
    ) {
      validMessage = '操作频率过高';
    }

    const errorResponse = {
      data: {},
      message: validMessage || message,
      code: -1,
      timestamp,
      path: request.url,
    };

    console.log(errorResponse);

    // 修改响应状态码为200， 但响应体包含错误信息
    response
      .status(status === 400 ? 200 : status)
      .header('Content-Type', 'application/json; charset=utf-8')
      .json(errorResponse);
  }
}
