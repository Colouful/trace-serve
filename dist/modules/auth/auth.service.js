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
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const jwt_1 = require("@nestjs/jwt");
const config_1 = require("@nestjs/config");
const bcrypt = require("bcryptjs");
const axios_1 = require("axios");
const user_entity_1 = require("../../entities/user.entity");
const team_user_entity_1 = require("../../entities/team-user.entity");
const Roles_1 = require("../../constant/Roles");
let AuthService = class AuthService {
    constructor(userRepository, teamUserRepository, jwtService, configService) {
        this.userRepository = userRepository;
        this.teamUserRepository = teamUserRepository;
        this.jwtService = jwtService;
        this.configService = configService;
    }
    async validateUser(username, password) {
        const user = await this.userRepository.findOne({
            where: { username, deletedAt: null },
            select: ['id', 'username', 'password', 'role', 'createdAt'],
        });
        if (!user) {
            return null;
        }
        const isPasswordValid = bcrypt.compareSync(password, user.password);
        if (!isPasswordValid) {
            return null;
        }
        const { password: _password, ...result } = user;
        return result;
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
            const casRole = data?.role_code || data?.role || '';
            let role = Roles_1.ROLES.USER;
            if (casRole) {
                const normalizedRole = casRole.toLowerCase().trim();
                if (normalizedRole === 'admin' || normalizedRole === 'administrator') {
                    role = Roles_1.ROLES.ADMIN;
                }
                else if (normalizedRole === 'user' || normalizedRole === '普通用户') {
                    role = Roles_1.ROLES.USER;
                }
                else if (normalizedRole === 'view-only' ||
                    normalizedRole === 'viewonly' ||
                    normalizedRole === '只读用户') {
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
                const { uuid } = await Promise.resolve().then(() => require('../../common/utils/uuid.util'));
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
                if (role && user.role !== role) {
                    updateData.role = role;
                }
                if (displayName && user.displayName !== displayName) {
                    updateData.displayName = displayName;
                }
                if (Object.keys(updateData).length > 0) {
                    await this.userRepository.update({ id: user.id }, updateData);
                    user = await this.userRepository.findOne({
                        where: { id: user.id },
                    });
                }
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
        config_1.ConfigService])
], AuthService);
//# sourceMappingURL=auth.service.js.map