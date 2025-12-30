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
const bcrypt = require("bcryptjs");
const user_entity_1 = require("../../entities/user.entity");
const team_user_entity_1 = require("../../entities/team-user.entity");
const Roles_1 = require("../../constant/Roles");
let AuthService = class AuthService {
    constructor(userRepository, teamUserRepository, jwtService) {
        this.userRepository = userRepository;
        this.teamUserRepository = teamUserRepository;
        this.jwtService = jwtService;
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
        const { password: _, ...result } = user;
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
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(1, (0, typeorm_1.InjectRepository)(team_user_entity_1.TeamUser)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        jwt_1.JwtService])
], AuthService);
//# sourceMappingURL=auth.service.js.map