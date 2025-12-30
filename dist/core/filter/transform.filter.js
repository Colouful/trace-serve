"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.HttpExceptionFilter = void 0;
const common_1 = require("@nestjs/common");
const moment = require("moment");
let HttpExceptionFilter = class HttpExceptionFilter {
    catch(exception, host) {
        const timestamp = moment().format('YYYY-MM-DD HH:mm:ss');
        const ctx = host.switchToHttp();
        const response = ctx.getResponse();
        const request = ctx.getRequest();
        const status = exception.getStatus();
        console.log(`[${timestamp}] '===status===' ${status}`);
        console.log(`[${timestamp}] '===response===' ${response}`);
        const exceptionResponse = exception.getResponse();
        let validMessage = '';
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
        if (validMessage === 'ThrottlerException: Too Many Requests' ||
            message === 'ThrottlerException: Too Many Requests') {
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
        response
            .status(status === 400 ? 200 : status)
            .header('Content-Type', 'application/json; charset=utf-8')
            .json(errorResponse);
    }
};
exports.HttpExceptionFilter = HttpExceptionFilter;
exports.HttpExceptionFilter = HttpExceptionFilter = __decorate([
    (0, common_1.Catch)(common_1.HttpException)
], HttpExceptionFilter);
//# sourceMappingURL=transform.filter.js.map