"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LoggingInterceptor = void 0;
const common_1 = require("@nestjs/common");
const operators_1 = require("rxjs/operators");
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const moment_1 = __importDefault(require("moment"));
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
        const timestamp = (0, moment_1.default)().format('YYYY-MM-DD HH:mm:ss.SSS');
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
            const logFileName = `${(0, moment_1.default)().format('YYYY-MM-DD')}.log`;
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