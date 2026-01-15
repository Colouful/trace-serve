import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
} from '@nestjs/common';
import moment from 'moment';
import { getStatusMessage } from '../../constant/StatusCodes';

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    const timestamp = moment().format('YYYY-MM-DD HH:mm:ss'); // 每次捕获异常时获取当前时间戳
    const ctx = host.switchToHttp(); // 获取请求上下文
    const response = ctx.getResponse(); // 获取请求上下文中的 response对象
    const request = ctx.getRequest(); // 获取请求对象
    const status = exception.getStatus(); // 获取异常状态码

    const exceptionResponse: any = exception.getResponse();
    let validMessage: string = '';

    if (typeof exceptionResponse === 'object') {
      validMessage =
        typeof exceptionResponse.message === 'string'
          ? exceptionResponse.message
          : exceptionResponse.message[0];
    }

    // 如果没有自定义消息，使用状态码对应的中文描述
    const defaultMessage = getStatusMessage(status);
    const message = exception.message
      ? exception.message
      : defaultMessage;

    // 特殊消息的中文翻译
    if (validMessage === 'Unauthorized') {
      validMessage = '未经授权的请求';
    }

    if (
      validMessage === 'ThrottlerException: Too Many Requests' ||
      message === 'ThrottlerException: Too Many Requests'
    ) {
      validMessage = '操作频率过高';
    }

    // 如果 validMessage 为空，使用状态码对应的中文描述或原始消息
    const finalMessage = validMessage || message || defaultMessage;

    const errorResponse = {
      data: {},
      message: finalMessage,
      code: -1,
      timestamp,
      path: request.url,
    };

    // 修改响应状态码为200， 但响应体包含错误信息
    // 对于400和401状态码，统一返回200，但响应体包含错误信息
    // 特别处理登录接口的401错误，也返回200状态码
    const isLoginPath = request.url === '/api/auth/login' || request.url.startsWith('/api/auth/login?');
    const shouldReturn200 = status === 400 || (status === 401 && isLoginPath);
    
    response
      .status(shouldReturn200 ? 200 : status)
      .header('Content-Type', 'application/json; charset=utf-8')
      .json(errorResponse);
  }
}
