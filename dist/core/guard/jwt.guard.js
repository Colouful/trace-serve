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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var JwtAuthGuard_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.JwtAuthGuard = void 0;
const common_1 = require("@nestjs/common");
const passport_1 = require("@nestjs/passport");
const core_1 = require("@nestjs/core");
const jwt = __importStar(require("jsonwebtoken"));
const ApiWriteList = __importStar(require("../../constant/ApiWriteList"));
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
        if (!this.requestUrl) {
            this.requestUrl = request.url;
            this.request = request;
        }
        return request;
    }
    canActivate(context) {
        const ctx = context.switchToHttp();
        const request = ctx.getRequest();
        this.requestUrl = request.url;
        this.request = request;
        let url = this.requestUrl.split('?')[0];
        url = url.endsWith('/') && url.length > 1 ? url.slice(0, -1) : url;
        const isPublic = this.reflector.getAllAndOverride(public_decorator_1.IS_PUBLIC_KEY, [
            context.getHandler(),
            context.getClass(),
        ]);
        if (isPublic) {
            this.logger.log(`[JwtAuthGuard] Public route detected, skipping JWT auth: ${url}`);
            return true;
        }
        if (ApiWriteList.JWT_IGNORE_LIST.includes(url)) {
            this.logger.log(`[JwtAuthGuard] URL in ignore list, skipping JWT auth: ${url}`);
            return true;
        }
        const shouldSkip = ApiWriteList.JWT_IGNORE_LIST.some((ignorePath) => {
            const pattern = ignorePath.replace(/:[^/]+/g, '[^/]+');
            const regex = new RegExp(`^${pattern}$`);
            return regex.test(url);
        });
        if (shouldSkip) {
            this.logger.log(`[JwtAuthGuard] URL matches ignore pattern, skipping JWT auth: ${url}`);
            return true;
        }
        this.logger.debug(`[JwtAuthGuard] JWT authentication required for: ${url}`);
        return super.canActivate(context);
    }
    handleRequest(err, user, info, context) {
        let url = this.requestUrl.split('?')[0];
        url = url.endsWith('/') && url.length > 1 ? url.slice(0, -1) : url;
        if (context) {
            const isPublic = this.reflector.getAllAndOverride(public_decorator_1.IS_PUBLIC_KEY, [context.getHandler(), context.getClass()]);
            if (isPublic) {
                this.logger.log(`[JwtAuthGuard] Public route in handleRequest, returning empty user: ${url}`);
                return {};
            }
        }
        if (ApiWriteList.JWT_IGNORE_LIST.includes(url)) {
            this.logger.log(`[JwtAuthGuard] URL in ignore list (handleRequest), returning empty user: ${url}`);
            return {};
        }
        const shouldSkip = ApiWriteList.JWT_IGNORE_LIST.some((ignorePath) => {
            const pattern = ignorePath.replace(/:[^/]+/g, '[^/]+');
            const regex = new RegExp(`^${pattern}$`);
            return regex.test(url);
        });
        if (shouldSkip) {
            this.logger.log(`[JwtAuthGuard] URL matches ignore pattern (handleRequest), returning empty user: ${url}`);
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
                    }
                }
                catch (e) {
                }
            }
        }
        if (shareToken) {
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