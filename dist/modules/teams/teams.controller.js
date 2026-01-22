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
exports.TeamsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const teams_service_1 = require("./teams.service");
const create_team_dto_1 = require("./dto/create-team.dto");
const update_team_dto_1 = require("./dto/update-team.dto");
const join_team_dto_1 = require("./dto/join-team.dto");
const create_team_user_dto_1 = require("./dto/create-team-user.dto");
const update_team_user_dto_1 = require("./dto/update-team-user.dto");
const jwt_guard_1 = require("../../core/guard/jwt.guard");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
const link_entity_1 = require("../../entities/link.entity");
const pixel_entity_1 = require("../../entities/pixel.entity");
const team_user_entity_1 = require("../../entities/team-user.entity");
const Roles_1 = require("../../constant/Roles");
let TeamsController = class TeamsController {
    constructor(teamsService, linkRepository, pixelRepository, teamUserRepository) {
        this.teamsService = teamsService;
        this.linkRepository = linkRepository;
        this.pixelRepository = pixelRepository;
        this.teamUserRepository = teamUserRepository;
    }
    async findAll(page, pageSize, search, orderBy, sortDescending, user) {
        return this.teamsService.findAll(user.userId, page ? Number(page) : 1, pageSize ? Number(pageSize) : 20, search, orderBy, sortDescending !== undefined ? sortDescending === true : false);
    }
    async create(createTeamDto, user) {
        if (!(await this.teamsService.canCreateTeam(user))) {
            throw new common_1.ForbiddenException();
        }
        return this.teamsService.create(createTeamDto, user.userId);
    }
    async joinTeam(joinTeamDto, user) {
        return this.teamsService.joinTeam(joinTeamDto.accessCode, user.userId);
    }
    async getTeamUsers(teamId, page, pageSize, search, user) {
        if (!(await this.teamsService.canViewTeam(user, teamId))) {
            throw new common_1.ForbiddenException('You must be a member of this team.');
        }
        return this.teamsService.getTeamUsers(teamId, page ? Number(page) : 1, pageSize ? Number(pageSize) : 20, search);
    }
    async createTeamUser(teamId, createTeamUserDto, user) {
        if (!(await this.teamsService.canUpdateTeam(user, teamId))) {
            throw new common_1.ForbiddenException('You must be the owner/manager of this team.');
        }
        return this.teamsService.createTeamUser(teamId, createTeamUserDto.userId, createTeamUserDto.role);
    }
    async getTeamUser(teamId, userId, user) {
        if (!(await this.teamsService.canUpdateTeam(user, teamId))) {
            throw new common_1.ForbiddenException('You must be the owner/manager of this team.');
        }
        const teamUser = await this.teamsService.getTeamUser(teamId, userId);
        if (!teamUser) {
            throw new common_1.ForbiddenException('The User does not exists on this team.');
        }
        return teamUser;
    }
    async updateTeamUser(teamId, userId, updateTeamUserDto, user) {
        if (!(await this.teamsService.canUpdateTeam(user, teamId))) {
            throw new common_1.ForbiddenException('You do not have permission to update this team');
        }
        const targetTeamUser = await this.teamsService.getTeamUser(teamId, userId);
        if (!targetTeamUser) {
            throw new common_1.ForbiddenException('The user does not exist on this team');
        }
        const currentUserTeamUser = await this.teamsService.getTeamUser(teamId, user.userId);
        if (updateTeamUserDto.role === create_team_user_dto_1.TeamRole.TEAM_OWNER) {
            if (!user.isAdmin && currentUserTeamUser?.role !== Roles_1.ROLES.TEAM_OWNER) {
                throw new common_1.ForbiddenException('Only team owner can assign owner role');
            }
        }
        if (targetTeamUser.role === Roles_1.ROLES.TEAM_OWNER &&
            updateTeamUserDto.role !== create_team_user_dto_1.TeamRole.TEAM_OWNER) {
            if (user.isAdmin) {
                const ownerCount = await this.teamUserRepository.count({
                    where: { teamId, role: Roles_1.ROLES.TEAM_OWNER },
                });
                if (ownerCount <= 1) {
                    throw new common_1.ForbiddenException('Cannot demote the last team owner');
                }
            }
            else if (user.userId === userId) {
                const ownerCount = await this.teamUserRepository.count({
                    where: { teamId, role: Roles_1.ROLES.TEAM_OWNER },
                });
                if (ownerCount <= 1) {
                    throw new common_1.ForbiddenException('Cannot demote yourself as you are the last team owner');
                }
            }
            else if (currentUserTeamUser?.role === Roles_1.ROLES.TEAM_OWNER) {
                const ownerCount = await this.teamUserRepository.count({
                    where: { teamId, role: Roles_1.ROLES.TEAM_OWNER },
                });
                if (ownerCount <= 1) {
                    throw new common_1.ForbiddenException('Cannot demote the last team owner');
                }
            }
            else {
                throw new common_1.ForbiddenException('You do not have permission to demote a team owner');
            }
        }
        if (user.userId === userId &&
            updateTeamUserDto.role === create_team_user_dto_1.TeamRole.TEAM_OWNER &&
            targetTeamUser.role !== Roles_1.ROLES.TEAM_OWNER) {
            throw new common_1.ForbiddenException('You cannot promote yourself to owner');
        }
        return this.teamsService.updateTeamUser(targetTeamUser.id, updateTeamUserDto.role);
    }
    async deleteTeamUser(teamId, userId, user) {
        if (!(await this.teamsService.canDeleteTeamUser(user, teamId, userId))) {
            throw new common_1.ForbiddenException('You do not have permission to remove this member');
        }
        const targetTeamUser = await this.teamsService.getTeamUser(teamId, userId);
        if (!targetTeamUser) {
            throw new common_1.ForbiddenException('The user does not exist on this team');
        }
        if (targetTeamUser.role === Roles_1.ROLES.TEAM_OWNER) {
            const ownerCount = await this.teamUserRepository.count({
                where: { teamId, role: Roles_1.ROLES.TEAM_OWNER },
            });
            if (ownerCount <= 1) {
                throw new common_1.ForbiddenException('Cannot remove the last team owner. Please assign another owner first.');
            }
        }
        await this.teamsService.removeTeamUser(teamId, userId);
        return { message: 'Team user removed successfully' };
    }
    async getTeamWebsites(teamId, page, pageSize, search, user) {
        if (!(await this.teamsService.canViewTeam(user, teamId))) {
            throw new common_1.ForbiddenException();
        }
        return this.teamsService.getTeamWebsites(teamId, page ? Number(page) : 1, pageSize ? Number(pageSize) : 20, search);
    }
    async getTeamLinks(teamId, page, pageSize, search, user) {
        if (!(await this.teamsService.canViewTeam(user, teamId))) {
            throw new common_1.ForbiddenException();
        }
        const queryBuilder = this.linkRepository.createQueryBuilder('link');
        queryBuilder
            .where('link.teamId = :teamId', { teamId })
            .andWhere('link.deletedAt IS NULL');
        if (search) {
            queryBuilder.andWhere('(link.name LIKE :search OR link.url LIKE :search OR link.slug LIKE :search)', { search: `%${search}%` });
        }
        const skip = ((page ? Number(page) : 1) - 1) * (pageSize ? Number(pageSize) : 20);
        queryBuilder.skip(skip).take(pageSize ? Number(pageSize) : 20);
        queryBuilder.orderBy('link.name', 'ASC');
        const [data, count] = await queryBuilder.getManyAndCount();
        return {
            data,
            count,
            page: page ? Number(page) : 1,
            pageSize: pageSize ? Number(pageSize) : 20,
            search,
        };
    }
    async getTeamPixels(teamId, page, pageSize, search, user) {
        if (!(await this.teamsService.canViewTeam(user, teamId))) {
            throw new common_1.ForbiddenException();
        }
        const queryBuilder = this.pixelRepository.createQueryBuilder('pixel');
        queryBuilder
            .where('pixel.teamId = :teamId', { teamId })
            .andWhere('pixel.deletedAt IS NULL');
        if (search) {
            queryBuilder.andWhere('(pixel.name LIKE :search OR pixel.slug LIKE :search)', {
                search: `%${search}%`,
            });
        }
        const skip = ((page ? Number(page) : 1) - 1) * (pageSize ? Number(pageSize) : 20);
        queryBuilder.skip(skip).take(pageSize ? Number(pageSize) : 20);
        queryBuilder.orderBy('pixel.name', 'ASC');
        const [data, count] = await queryBuilder.getManyAndCount();
        return {
            data,
            count,
            page: page ? Number(page) : 1,
            pageSize: pageSize ? Number(pageSize) : 20,
            search,
        };
    }
    async update(teamId, updateTeamDto, user) {
        if (!(await this.teamsService.canUpdateTeam(user, teamId))) {
            throw new common_1.ForbiddenException('You must be the owner/manager of this team.');
        }
        return this.teamsService.update(teamId, updateTeamDto);
    }
    async updateByPost(teamId, updateTeamDto, user) {
        if (!(await this.teamsService.canUpdateTeam(user, teamId))) {
            throw new common_1.ForbiddenException('You must be the owner/manager of this team.');
        }
        return this.teamsService.update(teamId, updateTeamDto);
    }
    async delete(teamId, user) {
        if (!(await this.teamsService.canDeleteTeam(user, teamId))) {
            throw new common_1.ForbiddenException('You do not have permission to delete this team.');
        }
        await this.teamsService.delete(teamId);
        return { message: 'Team deleted successfully' };
    }
    async findOne(teamId, user) {
        if (!(await this.teamsService.canViewTeam(user, teamId))) {
            throw new common_1.ForbiddenException('You must be a member of this team.');
        }
        return this.teamsService.findOne(teamId, true);
    }
};
exports.TeamsController = TeamsController;
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '获取团队列表' }),
    (0, common_1.Get)(),
    (0, swagger_1.ApiQuery)({ name: 'page', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'pageSize', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'search', required: false, type: String }),
    (0, swagger_1.ApiQuery)({ name: 'orderBy', required: false, type: String }),
    (0, swagger_1.ApiQuery)({ name: 'sortDescending', required: false, type: Boolean }),
    __param(0, (0, common_1.Query)('page')),
    __param(1, (0, common_1.Query)('pageSize')),
    __param(2, (0, common_1.Query)('search')),
    __param(3, (0, common_1.Query)('orderBy')),
    __param(4, (0, common_1.Query)('sortDescending')),
    __param(5, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Number, String, String, Boolean, Object]),
    __metadata("design:returntype", Promise)
], TeamsController.prototype, "findAll", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '创建团队' }),
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_team_dto_1.CreateTeamDto, Object]),
    __metadata("design:returntype", Promise)
], TeamsController.prototype, "create", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '加入团队' }),
    (0, common_1.Post)('join'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [join_team_dto_1.JoinTeamDto, Object]),
    __metadata("design:returntype", Promise)
], TeamsController.prototype, "joinTeam", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '获取团队成员列表' }),
    (0, common_1.Get)(':teamId/users'),
    (0, swagger_1.ApiQuery)({ name: 'page', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'pageSize', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'search', required: false, type: String }),
    __param(0, (0, common_1.Param)('teamId')),
    __param(1, (0, common_1.Query)('page')),
    __param(2, (0, common_1.Query)('pageSize')),
    __param(3, (0, common_1.Query)('search')),
    __param(4, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number, Number, String, Object]),
    __metadata("design:returntype", Promise)
], TeamsController.prototype, "getTeamUsers", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '添加团队成员' }),
    (0, common_1.Post)(':teamId/users'),
    __param(0, (0, common_1.Param)('teamId')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, create_team_user_dto_1.CreateTeamUserDto, Object]),
    __metadata("design:returntype", Promise)
], TeamsController.prototype, "createTeamUser", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '获取团队成员信息' }),
    (0, common_1.Get)(':teamId/users/:userId'),
    __param(0, (0, common_1.Param)('teamId')),
    __param(1, (0, common_1.Param)('userId')),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", Promise)
], TeamsController.prototype, "getTeamUser", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '更新团队成员角色' }),
    (0, common_1.Post)(':teamId/users/:userId'),
    __param(0, (0, common_1.Param)('teamId')),
    __param(1, (0, common_1.Param)('userId')),
    __param(2, (0, common_1.Body)()),
    __param(3, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, update_team_user_dto_1.UpdateTeamUserDto, Object]),
    __metadata("design:returntype", Promise)
], TeamsController.prototype, "updateTeamUser", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '删除团队成员' }),
    (0, common_1.Delete)(':teamId/users/:userId'),
    __param(0, (0, common_1.Param)('teamId')),
    __param(1, (0, common_1.Param)('userId')),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", Promise)
], TeamsController.prototype, "deleteTeamUser", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '获取团队网站列表' }),
    (0, common_1.Get)(':teamId/websites'),
    (0, swagger_1.ApiQuery)({ name: 'page', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'pageSize', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'search', required: false, type: String }),
    __param(0, (0, common_1.Param)('teamId')),
    __param(1, (0, common_1.Query)('page')),
    __param(2, (0, common_1.Query)('pageSize')),
    __param(3, (0, common_1.Query)('search')),
    __param(4, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number, Number, String, Object]),
    __metadata("design:returntype", Promise)
], TeamsController.prototype, "getTeamWebsites", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '获取团队链接列表' }),
    (0, common_1.Get)(':teamId/links'),
    (0, swagger_1.ApiQuery)({ name: 'page', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'pageSize', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'search', required: false, type: String }),
    __param(0, (0, common_1.Param)('teamId')),
    __param(1, (0, common_1.Query)('page')),
    __param(2, (0, common_1.Query)('pageSize')),
    __param(3, (0, common_1.Query)('search')),
    __param(4, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number, Number, String, Object]),
    __metadata("design:returntype", Promise)
], TeamsController.prototype, "getTeamLinks", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '获取团队像素列表' }),
    (0, common_1.Get)(':teamId/pixels'),
    (0, swagger_1.ApiQuery)({ name: 'page', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'pageSize', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'search', required: false, type: String }),
    __param(0, (0, common_1.Param)('teamId')),
    __param(1, (0, common_1.Query)('page')),
    __param(2, (0, common_1.Query)('pageSize')),
    __param(3, (0, common_1.Query)('search')),
    __param(4, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number, Number, String, Object]),
    __metadata("design:returntype", Promise)
], TeamsController.prototype, "getTeamPixels", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '更新团队信息' }),
    (0, common_1.Put)(':teamId'),
    __param(0, (0, common_1.Param)('teamId')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_team_dto_1.UpdateTeamDto, Object]),
    __metadata("design:returntype", Promise)
], TeamsController.prototype, "update", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '更新团队信息（POST方法，兼容原项目）' }),
    (0, common_1.Post)(':teamId'),
    __param(0, (0, common_1.Param)('teamId')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_team_dto_1.UpdateTeamDto, Object]),
    __metadata("design:returntype", Promise)
], TeamsController.prototype, "updateByPost", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '删除团队' }),
    (0, common_1.Delete)(':teamId'),
    __param(0, (0, common_1.Param)('teamId')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], TeamsController.prototype, "delete", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '获取单个团队信息' }),
    (0, common_1.Get)(':teamId'),
    __param(0, (0, common_1.Param)('teamId')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], TeamsController.prototype, "findOne", null);
exports.TeamsController = TeamsController = __decorate([
    (0, swagger_1.ApiTags)('团队管理'),
    (0, common_1.Controller)('teams'),
    (0, common_1.UseGuards)(jwt_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    __param(1, (0, typeorm_1.InjectRepository)(link_entity_1.Link)),
    __param(2, (0, typeorm_1.InjectRepository)(pixel_entity_1.Pixel)),
    __param(3, (0, typeorm_1.InjectRepository)(team_user_entity_1.TeamUser)),
    __metadata("design:paramtypes", [teams_service_1.TeamsService,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], TeamsController);
//# sourceMappingURL=teams.controller.js.map