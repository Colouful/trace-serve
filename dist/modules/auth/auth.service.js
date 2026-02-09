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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const jwt_1 = require("@nestjs/jwt");
const config_1 = require("@nestjs/config");
const bcrypt = __importStar(require("bcryptjs"));
const axios_1 = __importDefault(require("axios"));
const user_entity_1 = require("../../entities/user.entity");
const team_user_entity_1 = require("../../entities/team-user.entity");
const Roles_1 = require("../../constant/Roles");
const captcha_1 = require("../../common/captcha");
const redis_cache_service_1 = require("../../redis/redis-cache.service");
const RedisKeyPrefix_1 = require("../../constant/RedisKeyPrefix");
const LengthOfTime_1 = require("../../constant/LengthOfTime");
const uuid_util_1 = require("../../common/utils/uuid.util");
let AuthService = class AuthService {
    constructor(userRepository, teamUserRepository, jwtService, configService, toolsCaptcha, redisCacheService) {
        this.userRepository = userRepository;
        this.teamUserRepository = teamUserRepository;
        this.jwtService = jwtService;
        this.configService = configService;
        this.toolsCaptcha = toolsCaptcha;
        this.redisCacheService = redisCacheService;
    }
    async generateCaptcha() {
        const captcha = await this.toolsCaptcha.captchaFun(4);
        const captchaId = (0, uuid_util_1.uuid)();
        const captchaKey = `${RedisKeyPrefix_1.RedisPrefixCaptcha}${captchaId}`;
        await this.redisCacheService.cacheSet(captchaKey, captcha.text.toLowerCase(), LengthOfTime_1.CAPCODE_FIRST_SET_TIME);
        return {
            captchaId,
            svg: captcha.data,
        };
    }
    async verifyCaptcha(captchaId, captcha) {
        if (!captchaId || !captcha) {
            throw new common_1.BadRequestException('验证码ID和验证码不能为空');
        }
        const captchaKey = `${RedisKeyPrefix_1.RedisPrefixCaptcha}${captchaId}`;
        const storedCaptcha = await this.redisCacheService.cacheGet(captchaKey);
        if (!storedCaptcha) {
            throw new common_1.BadRequestException('验证码已过期，请重新获取');
        }
        if (storedCaptcha.toLowerCase() !== captcha.toLowerCase()) {
            throw new common_1.BadRequestException('验证码错误');
        }
        await this.redisCacheService.cacheDel(captchaKey);
    }
    async checkLoginBanned(username) {
        const bannedKey = `${RedisKeyPrefix_1.RedisPrefixLoginBanned}${username}`;
        const banned = await this.redisCacheService.cacheGet(bannedKey);
        if (banned) {
            throw new common_1.BadRequestException('由于连续多次密码错误，您的账号已被禁止登录2小时，请稍后再试');
        }
    }
    async getLoginFailureCount(username) {
        const failCountKey = `${RedisKeyPrefix_1.RedisPrefixLoginFailCount}${username}`;
        const currentCount = await this.redisCacheService.cacheGet(failCountKey);
        return currentCount ? parseInt(currentCount, 10) : 0;
    }
    async recordLoginFailure(username) {
        const failCountKey = `${RedisKeyPrefix_1.RedisPrefixLoginFailCount}${username}`;
        const currentCount = await this.redisCacheService.cacheGet(failCountKey);
        let newCount = 1;
        if (currentCount) {
            newCount = parseInt(currentCount, 10) + 1;
        }
        await this.redisCacheService.cacheSet(failCountKey, newCount.toString(), LengthOfTime_1.LOGIN_BANNED_TIME);
        if (newCount >= LengthOfTime_1.MAX_LOGIN_FAIL_COUNT) {
            const bannedKey = `${RedisKeyPrefix_1.RedisPrefixLoginBanned}${username}`;
            await this.redisCacheService.cacheSet(bannedKey, '1', LengthOfTime_1.LOGIN_BANNED_TIME);
        }
        return newCount;
    }
    async clearLoginFailure(username) {
        const failCountKey = `${RedisKeyPrefix_1.RedisPrefixLoginFailCount}${username}`;
        const bannedKey = `${RedisKeyPrefix_1.RedisPrefixLoginBanned}${username}`;
        await this.redisCacheService.cacheDel(failCountKey);
        await this.redisCacheService.cacheDel(bannedKey);
    }
    async validateUser(username, password, recordFailure = true) {
        const user = await this.userRepository.findOne({
            where: { username, deletedAt: null },
            select: ['id', 'username', 'password', 'role', 'createdAt'],
        });
        if (!user) {
            if (recordFailure) {
                const failureCount = await this.recordLoginFailure(username);
                return { user: null, failureCount };
            }
            return null;
        }
        const isPasswordValid = bcrypt.compareSync(password, user.password);
        if (!isPasswordValid) {
            if (recordFailure) {
                const failureCount = await this.recordLoginFailure(username);
                return { user: null, failureCount };
            }
            return null;
        }
        if (recordFailure) {
            await this.clearLoginFailure(username);
        }
        const { password: _password, ...result } = user;
        return { user: result };
    }
    async login(user) {
        const payload = { userId: user.id, role: user.role };
        const token = this.jwtService.sign(payload);
        const teams = await this.teamUserRepository.find({
            where: { userId: user.id },
            relations: ['team'],
        });
        return {
            token,
            user: {
                id: user.id,
                username: user.username,
                role: user.role,
                createdAt: user.createdAt,
                isAdmin: user.role === Roles_1.ROLES.ADMIN,
                teams: teams.map((tu) => ({
                    id: tu.team.id,
                    name: tu.team.name,
                    role: tu.role,
                })),
            },
        };
    }
    async verify(userId) {
        const user = await this.userRepository.findOne({
            where: { id: userId, deletedAt: null },
            select: ['id', 'username', 'role', 'createdAt'],
        });
        if (!user) {
            throw new common_1.UnauthorizedException('User not found');
        }
        const teams = await this.teamUserRepository.find({
            where: { userId: user.id },
            relations: ['team'],
        });
        return {
            ...user,
            isAdmin: user.role === Roles_1.ROLES.ADMIN,
            teams: teams.map((tu) => ({
                id: tu.team.id,
                name: tu.team.name,
                role: tu.role,
            })),
        };
    }
    async passwordlessLoginByTicket(ticket) {
        if (!ticket) {
            throw new common_1.HttpException('缺少 ticket', 200);
        }
        const casUrl = this.configService.get('CAS_LOGIN_URL');
        if (!casUrl) {
            throw new common_1.HttpException('CAS_LOGIN_URL 未配置', 500);
        }
        const requestConfig = {
            params: { ticket },
            timeout: 15000,
        };
        try {
            const response = await axios_1.default.get(casUrl, requestConfig);
            const data = response?.data ?? {};
            if (data?.status !== 'success') {
                throw new common_1.HttpException(`CAS 登录失败: ${(data?.msg || '未授权').toString()}`, 200);
            }
            const username = data?.username;
            const casRoleCode = data?.role_code || '';
            let role = Roles_1.ROLES.USER;
            if (casRoleCode) {
                const normalizedRole = casRoleCode.toLowerCase().trim();
                if (normalizedRole === 'admin') {
                    role = Roles_1.ROLES.ADMIN;
                }
                else if (normalizedRole === 'user') {
                    role = Roles_1.ROLES.USER;
                }
                else if (normalizedRole === 'view-only' ||
                    normalizedRole === 'viewonly') {
                    role = Roles_1.ROLES.VIEW_ONLY;
                }
                else {
                    role = Roles_1.ROLES.USER;
                }
            }
            const casUserId = String(data?.user_id || data?.pro_id || '');
            const displayName = data?.name || data?.display_name || '';
            if (!username) {
                throw new common_1.HttpException('CAS 登录失败: 缺少账号信息', 200);
            }
            let user;
            try {
                user = await this.userRepository.findOne({
                    where: { username, deletedAt: null },
                });
            }
            catch {
                user = null;
            }
            if (!user) {
                const defaultPassword = await bcrypt.hash('123456', 10);
                const { uuid } = await Promise.resolve().then(() => __importStar(require('../../common/utils/uuid.util')));
                user = this.userRepository.create({
                    id: casUserId || uuid(),
                    username,
                    password: defaultPassword,
                    role,
                    displayName: displayName || username,
                    createdAt: new Date(),
                });
                user = await this.userRepository.save(user);
            }
            else {
                const updateData = {};
                updateData.role = role;
                if (displayName && user.displayName !== displayName) {
                    updateData.displayName = displayName;
                }
                await this.userRepository.update({ id: user.id }, updateData);
                user = await this.userRepository.findOne({
                    where: { id: user.id },
                });
            }
            const loginResult = await this.login(user);
            return {
                token: loginResult.token,
                userInfo: loginResult.user,
            };
        }
        catch (error) {
            const errMsg = (error?.response?.data?.message ||
                error?.message ||
                '请求失败').toString();
            throw new common_1.HttpException(`CAS 登录失败: ${errMsg}`, 200);
        }
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(1, (0, typeorm_1.InjectRepository)(team_user_entity_1.TeamUser)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        jwt_1.JwtService,
        config_1.ConfigService,
        captcha_1.ToolsCaptcha,
        redis_cache_service_1.RedisCacheService])
], AuthService);
//# sourceMappingURL=auth.service.js.map