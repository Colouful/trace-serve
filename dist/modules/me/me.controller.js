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
exports.MeController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const users_service_1 = require("../users/users.service");
const change_password_dto_1 = require("../users/dto/change-password.dto");
const jwt_guard_1 = require("../../core/guard/jwt.guard");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
const auth_service_1 = require("../auth/auth.service");
const websites_service_1 = require("../websites/websites.service");
const teams_service_1 = require("../teams/teams.service");
let MeController = class MeController {
    constructor(usersService, authService, websitesService, teamsService) {
        this.usersService = usersService;
        this.authService = authService;
        this.websitesService = websitesService;
        this.teamsService = teamsService;
    }
    async getMe(user) {
        return this.authService.verify(user.userId);
    }
    async changePassword(changePasswordDto, user) {
        return this.usersService.changePassword(user.userId, changePasswordDto, user);
    }
    async getMyWebsites(page, pageSize, includeTeams, user) {
        return this.websitesService.findAll(user.userId, page ? Number(page) : 1, pageSize ? Number(pageSize) : 20, undefined, 'name', includeTeams === true);
    }
    async getMyTeams(page, pageSize, user) {
        return this.teamsService.findAll(user.userId, page ? Number(page) : 1, pageSize ? Number(pageSize) : 20);
    }
};
exports.MeController = MeController;
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '获取当前用户信息' }),
    (0, common_1.Get)(),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], MeController.prototype, "getMe", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '修改密码' }),
    (0, common_1.Post)('password'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [change_password_dto_1.ChangePasswordDto, Object]),
    __metadata("design:returntype", Promise)
], MeController.prototype, "changePassword", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '获取当前用户的网站列表' }),
    (0, common_1.Get)('websites'),
    (0, swagger_1.ApiQuery)({ name: 'page', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'pageSize', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'includeTeams', required: false, type: Boolean }),
    __param(0, (0, common_1.Query)('page')),
    __param(1, (0, common_1.Query)('pageSize')),
    __param(2, (0, common_1.Query)('includeTeams')),
    __param(3, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Number, Boolean, Object]),
    __metadata("design:returntype", Promise)
], MeController.prototype, "getMyWebsites", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '获取当前用户的团队列表' }),
    (0, common_1.Get)('teams'),
    (0, swagger_1.ApiQuery)({ name: 'page', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'pageSize', required: false, type: Number }),
    __param(0, (0, common_1.Query)('page')),
    __param(1, (0, common_1.Query)('pageSize')),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Number, Object]),
    __metadata("design:returntype", Promise)
], MeController.prototype, "getMyTeams", null);
exports.MeController = MeController = __decorate([
    (0, swagger_1.ApiTags)('当前用户'),
    (0, common_1.Controller)('me'),
    (0, common_1.UseGuards)(jwt_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    __metadata("design:paramtypes", [users_service_1.UsersService,
        auth_service_1.AuthService,
        websites_service_1.WebsitesService,
        teams_service_1.TeamsService])
], MeController);
//# sourceMappingURL=me.controller.js.map