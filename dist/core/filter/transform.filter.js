"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.HttpExceptionFilter = void 0;
const common_1 = require("@nestjs/common");
const moment_1 = __importDefault(require("moment"));
const StatusCodes_1 = require("../../constant/StatusCodes");
let HttpExceptionFilter = class HttpExceptionFilter {
    catch(exception, host) {
        const timestamp = (0, moment_1.default)().format('YYYY-MM-DD HH:mm:ss');
        const ctx = host.switchToHttp();
        const response = ctx.getResponse();
        const request = ctx.getRequest();
        const status = exception.getStatus();
        const exceptionResponse = exception.getResponse();
        let validMessage = '';
        if (typeof exceptionResponse === 'object') {
            validMessage =
                typeof exceptionResponse.message === 'string'
                    ? exceptionResponse.message
                    : exceptionResponse.message[0];
        }
        const defaultMessage = (0, StatusCodes_1.getStatusMessage)(status);
        const message = exception.message
            ? exception.message
            : defaultMessage;
        if (validMessage === 'Unauthorized') {
            validMessage = '未经授权的请求';
        }
        if (validMessage === 'ThrottlerException: Too Many Requests' ||
            message === 'ThrottlerException: Too Many Requests') {
            validMessage = '操作频率过高';
        }
        const finalMessage = validMessage || message || defaultMessage;
        const errorResponse = {
            data: {},
            message: finalMessage,
            code: -1,
            timestamp,
            path: request.url,
        };
        const isLoginPath = request.url === '/api/auth/login' || request.url.startsWith('/api/auth/login?');
        const shouldReturn200 = status === 400 || (status === 401 && isLoginPath);
        response
            .status(shouldReturn200 ? 200 : status)
            .header('Content-Type', 'application/json; charset=utf-8')
            .json(errorResponse);
    }
};
exports.HttpExceptionFilter = HttpExceptionFilter;
exports.HttpExceptionFilter = HttpExceptionFilter = __decorate([
    (0, common_1.Catch)(common_1.HttpException)
], HttpExceptionFilter);
//# sourceMappingURL=transform.filter.js.map