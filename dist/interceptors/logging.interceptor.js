"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LoggingInterceptor = void 0;
const common_1 = require("@nestjs/common");
const operators_1 = require("rxjs/operators");
const fs = require("fs");
const path = require("path");
const moment = require("moment");
let LoggingInterceptor = class LoggingInterceptor {
    constructor() {
        this.logger = new common_1.Logger('HTTP');
        this.logPath = path.join(process.cwd(), 'logs');
        if (!fs.existsSync(this.logPath)) {
            fs.mkdirSync(this.logPath, { recursive: true });
        }
    }
    formatLogContent(content) {
        const { timestamp, method, url, ip, body, response, duration } = content;
        const queryString = url.split('?')[1];
        const query = queryString
            ? Object.fromEntries(new URLSearchParams(queryString))
            : {};
        const safeBody = { ...body };
        ['password', 'token', 'secret'].forEach((key) => {
            if (key in safeBody)
                delete safeBody[key];
        });
        const safeStringify = (obj) => {
            try {
                const seen = new WeakSet();
                return JSON.stringify(obj, (key, value) => {
                    if (typeof value === 'object' && value !== null) {
                        if (seen.has(value)) {
                            return '[Circular]';
                        }
                        seen.add(value);
                    }
                    if (value && typeof value === 'object' && value.constructor) {
                        const constructorName = value.constructor.name;
                        if ([
                            'Socket',
                            'Server',
                            'IncomingMessage',
                            'ServerResponse',
                        ].includes(constructorName)) {
                            return `[${constructorName}]`;
                        }
                    }
                    return value;
                }, 2);
            }
            catch (error) {
                return `[Stringify Error: ${error.message}]`;
            }
        };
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
        const durationContent = duration !== undefined ? `处理时间: ${duration}ms\n` : '';
        return `${header}${params}${bodyContent}${responseContent}${durationContent}${'='.repeat(80)}\n`;
    }
    intercept(context, next) {
        const request = context.switchToHttp().getRequest();
        const { method, url, body } = request;
        const now = Date.now();
        const timestamp = moment().format('YYYY-MM-DD HH:mm:ss.SSS');
        const ip = request.ip ||
            request.connection?.remoteAddress ||
            request.socket?.remoteAddress ||
            request.headers['x-forwarded-for']?.split(',')[0] ||
            'unknown';
        return next.handle().pipe((0, operators_1.map)((response) => {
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
            fs.appendFileSync(logFilePath, this.formatLogContent(logContent), 'utf8');
            this.logger.log(`${method} ${url} ${duration}ms - IP: ${ip}`);
            return response;
        }));
    }
};
exports.LoggingInterceptor = LoggingInterceptor;
exports.LoggingInterceptor = LoggingInterceptor = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], LoggingInterceptor);
//# sourceMappingURL=logging.interceptor.js.map