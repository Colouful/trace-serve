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
exports.UsersController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const users_service_1 = require("./users.service");
const create_user_dto_1 = require("./dto/create-user.dto");
const update_user_dto_1 = require("./dto/update-user.dto");
const jwt_guard_1 = require("../../core/guard/jwt.guard");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
const websites_service_1 = require("../websites/websites.service");
const teams_service_1 = require("../teams/teams.service");
let UsersController = class UsersController {
    constructor(usersService, websitesService, teamsService) {
        this.usersService = usersService;
        this.websitesService = websitesService;
        this.teamsService = teamsService;
    }
    async findAll(page, pageSize, search, orderBy, sortDescending, user) {
        if (!(await this.usersService.canViewUsers(user))) {
            throw new common_1.ForbiddenException();
        }
        return this.usersService.findAll(page ? Number(page) : 1, pageSize ? Number(pageSize) : 20, search, orderBy || 'createdAt', sortDescending !== undefined ? sortDescending === true : true);
    }
    async findOne(userId, user) {
        if (!(await this.usersService.canViewUser(user, userId))) {
            throw new common_1.ForbiddenException();
        }
        return this.usersService.findOne(userId);
    }
    async create(createUserDto, user) {
        if (!(await this.usersService.canCreateUser(user))) {
            throw new common_1.ForbiddenException();
        }
        return this.usersService.create(createUserDto, user);
    }
    async update(userId, updateUserDto, user) {
        if (!(await this.usersService.canUpdateUser(user, userId))) {
            throw new common_1.ForbiddenException();
        }
        return this.usersService.update(userId, updateUserDto, user);
    }
    async delete(userId, user) {
        if (!(await this.usersService.canDeleteUser(user))) {
            throw new common_1.ForbiddenException();
        }
        await this.usersService.delete(userId, user);
        return { message: 'User deleted successfully' };
    }
    async getUserWebsites(userId, page, pageSize, includeTeams, user) {
        if (!(await this.usersService.canViewUser(user, userId))) {
            throw new common_1.ForbiddenException('You do not have permission to view this user');
        }
        return this.websitesService.findAll(userId, page ? Number(page) : 1, pageSize ? Number(pageSize) : 20, undefined, 'name', includeTeams === true);
    }
    async getUserTeams(userId, page, pageSize, user) {
        if (!(await this.usersService.canViewUser(user, userId))) {
            throw new common_1.ForbiddenException('You do not have permission to view this user');
        }
        return this.teamsService.findAll(userId, page ? Number(page) : 1, pageSize ? Number(pageSize) : 20);
    }
};
exports.UsersController = UsersController;
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '获取用户列表' }),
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
], UsersController.prototype, "findAll", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '获取单个用户信息' }),
    (0, common_1.Get)(':userId'),
    __param(0, (0, common_1.Param)('userId')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "findOne", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '创建用户' }),
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_user_dto_1.CreateUserDto, Object]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "create", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '更新用户信息' }),
    (0, common_1.Post)(':userId'),
    __param(0, (0, common_1.Param)('userId')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_user_dto_1.UpdateUserDto, Object]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "update", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '删除用户' }),
    (0, common_1.Delete)(':userId'),
    __param(0, (0, common_1.Param)('userId')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "delete", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '获取用户的网站列表' }),
    (0, common_1.Get)(':userId/websites'),
    (0, swagger_1.ApiQuery)({ name: 'page', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'pageSize', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'includeTeams', required: false, type: Boolean }),
    __param(0, (0, common_1.Param)('userId')),
    __param(1, (0, common_1.Query)('page')),
    __param(2, (0, common_1.Query)('pageSize')),
    __param(3, (0, common_1.Query)('includeTeams')),
    __param(4, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number, Number, Boolean, Object]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "getUserWebsites", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '获取用户的团队列表' }),
    (0, common_1.Get)(':userId/teams'),
    (0, swagger_1.ApiQuery)({ name: 'page', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'pageSize', required: false, type: Number }),
    __param(0, (0, common_1.Param)('userId')),
    __param(1, (0, common_1.Query)('page')),
    __param(2, (0, common_1.Query)('pageSize')),
    __param(3, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number, Number, Object]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "getUserTeams", null);
exports.UsersController = UsersController = __decorate([
    (0, swagger_1.ApiTags)('用户管理'),
    (0, common_1.Controller)('users'),
    (0, common_1.UseGuards)(jwt_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    __param(1, (0, common_1.Inject)((0, common_1.forwardRef)(() => websites_service_1.WebsitesService))),
    __param(2, (0, common_1.Inject)((0, common_1.forwardRef)(() => teams_service_1.TeamsService))),
    __metadata("design:paramtypes", [users_service_1.UsersService,
        websites_service_1.WebsitesService,
        teams_service_1.TeamsService])
], UsersController);
//# sourceMappingURL=users.controller.js.map