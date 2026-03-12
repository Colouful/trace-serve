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
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsersService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const bcrypt = __importStar(require("bcryptjs"));
const user_entity_1 = require("../../entities/user.entity");
const website_entity_1 = require("../../entities/website.entity");
const team_entity_1 = require("../../entities/team.entity");
const team_user_entity_1 = require("../../entities/team-user.entity");
const report_entity_1 = require("../../entities/report.entity");
const event_data_entity_1 = require("../../entities/event-data.entity");
const session_data_entity_1 = require("../../entities/session-data.entity");
const website_event_entity_1 = require("../../entities/website-event.entity");
const session_entity_1 = require("../../entities/session.entity");
const Roles_1 = require("../../constant/Roles");
const uuid_util_1 = require("../../common/utils/uuid.util");
const permissions_service_1 = require("../../common/services/permissions.service");
let UsersService = class UsersService {
    constructor(userRepository, websiteRepository, teamRepository, teamUserRepository, reportRepository, dataSource, permissionsService) {
        this.userRepository = userRepository;
        this.websiteRepository = websiteRepository;
        this.teamRepository = teamRepository;
        this.teamUserRepository = teamUserRepository;
        this.reportRepository = reportRepository;
        this.dataSource = dataSource;
        this.permissionsService = permissionsService;
    }
    async findAll(page = 1, pageSize = 20, search, orderBy = 'createdAt', sortDescending = true) {
        const queryBuilder = this.userRepository.createQueryBuilder('user');
        if (search) {
            queryBuilder.where('user.username LIKE :search', {
                search: `%${search}%`,
            });
        }
        queryBuilder.andWhere('user.deletedAt IS NULL');
        queryBuilder.loadRelationCountAndMap('user.websiteCount', 'user.websites', 'website', (qb) => qb.where('website.deletedAt IS NULL'));
        const skip = (page - 1) * pageSize;
        queryBuilder.skip(skip).take(pageSize);
        if (orderBy) {
            queryBuilder.orderBy(`user.${orderBy}`, sortDescending ? 'DESC' : 'ASC');
        }
        const [data, count] = await queryBuilder.getManyAndCount();
        const dataWithCount = data.map((user) => ({
            ...user,
            _count: {
                websites: user.websiteCount ?? 0,
            },
        }));
        return {
            data: dataWithCount,
            count,
            page,
            pageSize,
            orderBy,
            sortDescending,
            search,
        };
    }
    async findOne(userId, includePassword = false) {
        const selectFields = [
            'id',
            'username',
            'role',
            'createdAt',
        ];
        if (includePassword) {
            selectFields.push('password');
        }
        const user = await this.userRepository.findOne({
            where: { id: userId, deletedAt: null },
            select: selectFields,
        });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        return user;
    }
    async findByUsername(username, includePassword = false, showDeleted = false) {
        const where = { username };
        if (!showDeleted) {
            where.deletedAt = null;
        }
        const selectFields = [
            'id',
            'username',
            'role',
            'createdAt',
        ];
        if (includePassword) {
            selectFields.push('password');
        }
        return this.userRepository.findOne({
            where,
            select: selectFields,
        });
    }
    async create(createUserDto, currentUser) {
        const existingUser = await this.findByUsername(createUserDto.username, false, true);
        if (existingUser) {
            throw new common_1.BadRequestException('User already exists');
        }
        const requestedRole = createUserDto.role || Roles_1.ROLES.USER;
        if (requestedRole === Roles_1.ROLES.ADMIN) {
            if (!currentUser || !currentUser.isAdmin) {
                throw new common_1.ForbiddenException('只有管理员可以创建管理员用户');
            }
        }
        const user = this.userRepository.create({
            id: createUserDto.id || (0, uuid_util_1.uuid)(),
            username: createUserDto.username,
            password: bcrypt.hashSync(createUserDto.password, 10),
            role: requestedRole,
        });
        const saved = await this.userRepository.save(user);
        const { password, ...result } = saved;
        return result;
    }
    async update(userId, updateUserDto, currentUser) {
        if (!currentUser) {
            throw new common_1.ForbiddenException('未授权访问');
        }
        const user = await this.findOne(userId);
        const isUpdatingSelf = (currentUser.userId && currentUser.userId === userId) ||
            (currentUser.id && currentUser.id === userId);
        if (isUpdatingSelf && updateUserDto.role) {
            throw new common_1.ForbiddenException('您不能修改自己的角色!');
        }
        if (isUpdatingSelf && updateUserDto.username && !currentUser.isAdmin) {
            throw new common_1.ForbiddenException('您不能修改自己的用户名!');
        }
        if (updateUserDto.password) {
            throw new common_1.BadRequestException('请使用 /me/password 接口修改密码');
        }
        const data = {};
        if (updateUserDto.role && currentUser.isAdmin) {
            data.role = updateUserDto.role;
        }
        if (updateUserDto.username && currentUser.isAdmin) {
            if (user.username !== updateUserDto.username) {
                const existingUser = await this.findByUsername(updateUserDto.username);
                if (existingUser) {
                    throw new common_1.BadRequestException('User already exists');
                }
            }
            data.username = updateUserDto.username;
        }
        await this.userRepository.update(userId, data);
        return this.findOne(userId);
    }
    async changePassword(userId, changePasswordDto, currentUser) {
        if (!currentUser) {
            throw new common_1.ForbiddenException('未授权访问');
        }
        const isChangingOwnPassword = (currentUser.userId && currentUser.userId === userId) ||
            (currentUser.id && currentUser.id === userId);
        if (!isChangingOwnPassword) {
            throw new common_1.ForbiddenException('您只能修改自己的密码');
        }
        const user = await this.findOne(userId, true);
        if (!bcrypt.compareSync(changePasswordDto.currentPassword, user.password)) {
            throw new common_1.BadRequestException('当前密码不正确');
        }
        const password = bcrypt.hashSync(changePasswordDto.newPassword, 10);
        await this.userRepository.update(userId, { password });
        return this.findOne(userId);
    }
    async delete(userId, currentUser) {
        if (userId === currentUser.userId) {
            throw new common_1.BadRequestException('You cannot delete yourself.');
        }
        const user = await this.findOne(userId);
        const websites = await this.websiteRepository.find({
            where: { userId },
        });
        const websiteIds = websites.map((w) => w.id);
        const teams = await this.teamRepository
            .createQueryBuilder('team')
            .innerJoin('team.members', 'member')
            .where('member.userId = :userId', { userId })
            .andWhere('member.role = :role', { role: Roles_1.ROLES.TEAM_OWNER })
            .getMany();
        const teamIds = teams.map((t) => t.id);
        const cloudMode = process.env.CLOUD_MODE === 'true';
        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();
        try {
            if (cloudMode) {
                if (websiteIds.length > 0) {
                    await queryRunner.manager.update(website_entity_1.Website, { id: (0, typeorm_2.In)(websiteIds) }, { deletedAt: new Date() });
                }
                await queryRunner.manager.update(user_entity_1.User, { id: userId }, {
                    username: (0, uuid_util_1.uuid)(),
                    deletedAt: new Date(),
                });
            }
            else {
                if (websiteIds.length > 0) {
                    await queryRunner.manager.delete(event_data_entity_1.EventData, {
                        websiteId: (0, typeorm_2.In)(websiteIds),
                    });
                    await queryRunner.manager.delete(session_data_entity_1.SessionData, {
                        websiteId: (0, typeorm_2.In)(websiteIds),
                    });
                    await queryRunner.manager.delete(website_event_entity_1.WebsiteEvent, {
                        websiteId: (0, typeorm_2.In)(websiteIds),
                    });
                    await queryRunner.manager.delete(session_entity_1.Session, {
                        websiteId: (0, typeorm_2.In)(websiteIds),
                    });
                }
                if (teamIds.length > 0) {
                    await queryRunner.manager
                        .createQueryBuilder()
                        .delete()
                        .from(team_user_entity_1.TeamUser)
                        .where('teamId IN (:...teamIds) OR userId = :userId', {
                        teamIds,
                        userId,
                    })
                        .execute();
                }
                else {
                    await queryRunner.manager.delete(team_user_entity_1.TeamUser, { userId });
                }
                if (teamIds.length > 0) {
                    await queryRunner.manager.delete(team_entity_1.Team, { id: (0, typeorm_2.In)(teamIds) });
                }
                if (websiteIds.length > 0) {
                    await queryRunner.manager
                        .createQueryBuilder()
                        .delete()
                        .from(report_entity_1.Report)
                        .where('websiteId IN (:...websiteIds) OR userId = :userId', {
                        websiteIds,
                        userId,
                    })
                        .execute();
                }
                else {
                    await queryRunner.manager.delete(report_entity_1.Report, { userId });
                }
                if (websiteIds.length > 0) {
                    await queryRunner.manager.delete(website_entity_1.Website, { id: (0, typeorm_2.In)(websiteIds) });
                }
                await queryRunner.manager.delete(user_entity_1.User, { id: userId });
            }
            await queryRunner.commitTransaction();
        }
        catch (error) {
            await queryRunner.rollbackTransaction();
            throw error;
        }
        finally {
            await queryRunner.release();
        }
    }
    async canCreateUser(user) {
        return this.permissionsService.canCreateUser({
            id: user.userId,
            role: user.role,
            isAdmin: user.isAdmin,
        });
    }
    async canViewUser(user, viewedUserId) {
        return this.permissionsService.canViewUser({ id: user.userId, role: user.role, isAdmin: user.isAdmin }, viewedUserId);
    }
    async canViewUsers(user) {
        return this.permissionsService.canViewUsers({
            id: user.userId,
            role: user.role,
            isAdmin: user.isAdmin,
        });
    }
    async canUpdateUser(user, viewedUserId) {
        return this.permissionsService.canUpdateUser({ id: user.userId, role: user.role, isAdmin: user.isAdmin }, viewedUserId);
    }
    async canDeleteUser(user) {
        return this.permissionsService.canDeleteUser({
            id: user.userId,
            role: user.role,
            isAdmin: user.isAdmin,
        });
    }
};
exports.UsersService = UsersService;
exports.UsersService = UsersService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(1, (0, typeorm_1.InjectRepository)(website_entity_1.Website)),
    __param(2, (0, typeorm_1.InjectRepository)(team_entity_1.Team)),
    __param(3, (0, typeorm_1.InjectRepository)(team_user_entity_1.TeamUser)),
    __param(4, (0, typeorm_1.InjectRepository)(report_entity_1.Report)),
    __param(6, (0, common_1.Inject)((0, common_1.forwardRef)(() => permissions_service_1.PermissionsService))),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.DataSource,
        permissions_service_1.PermissionsService])
], UsersService);
//# sourceMappingURL=users.service.js.map