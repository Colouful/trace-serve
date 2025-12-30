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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var JwtAuthGuard_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.JwtAuthGuard = void 0;
const common_1 = require("@nestjs/common");
const passport_1 = require("@nestjs/passport");
const core_1 = require("@nestjs/core");
const jwt = require("jsonwebtoken");
const ApiWriteList = require("../../constant/ApiWriteList");
const public_decorator_1 = require("../../common/public.decorator");
let JwtAuthGuard = JwtAuthGuard_1 = class JwtAuthGuard extends (0, passport_1.AuthGuard)('jwt') {
    constructor(reflector) {
        super();
        this.logger = new common_1.Logger(JwtAuthGuard_1.name);
        this.requestUrl = '';
        this.request = null;
        this.reflector = reflector || new core_1.Reflector();
    }
    getRequest(context) {
        const ctx = context.switchToHttp();
        const request = ctx.getRequest();
        this.requestUrl = request.url;
        this.request = request;
        const authHeader = request.headers?.authorization;
        const allHeaders = request.headers || {};
        this.logger.log(`=== JWT Guard Debug ===`);
        this.logger.log(`Request URL: ${this.requestUrl}`);
        this.logger.log(`Request Method: ${request.method}`);
        this.logger.log(`All Headers Keys: ${Object.keys(allHeaders).join(', ')}`);
        this.logger.log(`Authorization header: ${authHeader ? 'Present' : 'Missing'}`);
        if (authHeader) {
            this.logger.log(`Authorization header value: ${authHeader}`);
            this.logger.log(`Authorization header length: ${authHeader.length}`);
            this.logger.log(`Authorization header starts with Bearer: ${authHeader.startsWith('Bearer ')}`);
            if (authHeader.startsWith('Bearer ')) {
                const token = authHeader.substring(7);
                this.logger.log(`Token length: ${token.length}`);
                this.logger.log(`Token preview: ${token.substring(0, 20)}...`);
            }
            else {
                this.logger.warn(`Authorization header does NOT start with 'Bearer '`);
            }
        }
        else {
            this.logger.warn(`Authorization header is MISSING`);
            this.logger.warn(`Available headers: ${JSON.stringify(Object.keys(allHeaders))}`);
        }
        this.logger.log(`=== End JWT Guard Debug ===`);
        return request;
    }
    canActivate(context) {
        const isPublic = this.reflector.getAllAndOverride(public_decorator_1.IS_PUBLIC_KEY, [
            context.getHandler(),
            context.getClass(),
        ]);
        if (isPublic) {
            return true;
        }
        return super.canActivate(context);
    }
    handleRequest(err, user, info, context) {
        if (context) {
            const isPublic = this.reflector.getAllAndOverride(public_decorator_1.IS_PUBLIC_KEY, [
                context.getHandler(),
                context.getClass(),
            ]);
            if (isPublic) {
                return {};
            }
        }
        const url = this.requestUrl.split('?')[0];
        if (ApiWriteList.JWT_IGNORE_LIST.includes(url)) {
            this.logger.debug(`Skipping JWT auth for URL: ${url}`);
            return {};
        }
        const shouldSkip = ApiWriteList.JWT_IGNORE_LIST.some((ignorePath) => {
            const pattern = ignorePath.replace(/:[^/]+/g, '[^/]+');
            const regex = new RegExp(`^${pattern}$`);
            return regex.test(url);
        });
        if (shouldSkip) {
            this.logger.debug(`Skipping JWT auth for URL: ${url} (matched pattern)`);
            return {};
        }
        let shareToken = null;
        if (this.request) {
            const shareTokenHeader = this.request.headers?.['x-umami-share-token'] ||
                this.request.headers?.['X-Umami-Share-Token'];
            if (shareTokenHeader) {
                try {
                    const secret = process.env.JWT_SECRET || 'your-secret-key';
                    const decoded = jwt.verify(shareTokenHeader, secret);
                    if (decoded && decoded.websiteId) {
                        shareToken = { websiteId: decoded.websiteId };
                        this.logger.debug(`ShareToken found: websiteId=${decoded.websiteId}`);
                    }
                }
                catch (e) {
                    this.logger.debug(`Failed to parse shareToken: ${e?.message || e}`);
                }
            }
        }
        if (shareToken) {
            this.logger.debug(`Allowing access with shareToken for URL: ${url}`);
            return {
                shareToken,
            };
        }
        if (err) {
            this.logger.error(`JWT Auth Error: ${err.message || err}`);
            this.logger.error(`JWT Auth Error details: ${JSON.stringify(err)}`);
            throw new common_1.UnauthorizedException('');
        }
        if (info) {
            this.logger.warn(`JWT Auth Info: ${JSON.stringify(info)}`);
        }
        if (!user) {
            this.logger.warn(`JWT Auth Failed: No user found for URL: ${url}`);
            this.logger.warn(`JWT Auth Failed: err=${err}, info=${JSON.stringify(info)}`);
            throw new common_1.UnauthorizedException('');
        }
        const userWithAdmin = {
            ...user,
            isAdmin: user?.role === 'admin',
            shareToken,
        };
        this.logger.debug(`JWT Auth Success: User ID ${user?.userId}, Role: ${user?.role}`);
        return userWithAdmin;
    }
};
exports.JwtAuthGuard = JwtAuthGuard;
exports.JwtAuthGuard = JwtAuthGuard = JwtAuthGuard_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Optional)()),
    __param(0, (0, common_1.Inject)(core_1.Reflector)),
    __metadata("design:paramtypes", [core_1.Reflector])
], JwtAuthGuard);
//# sourceMappingURL=jwt.guard.js.map