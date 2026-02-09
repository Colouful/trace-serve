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
exports.AdminWebsitesController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const websites_service_1 = require("../websites/websites.service");
const jwt_guard_1 = require("../../core/guard/jwt.guard");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
let AdminWebsitesController = class AdminWebsitesController {
    constructor(websitesService) {
        this.websitesService = websitesService;
    }
    async findAll(page, pageSize, search, orderBy, sortDescending, user) {
        if (!(await this.websitesService.canViewAllWebsites(user))) {
            throw new common_1.ForbiddenException();
        }
        return this.websitesService.findAllForAdmin(page ? Number(page) : 1, pageSize ? Number(pageSize) : 20, search, orderBy || 'createdAt', sortDescending !== undefined ? sortDescending === true : true);
    }
};
exports.AdminWebsitesController = AdminWebsitesController;
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '获取所有网站列表（管理员）' }),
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
], AdminWebsitesController.prototype, "findAll", null);
exports.AdminWebsitesController = AdminWebsitesController = __decorate([
    (0, swagger_1.ApiTags)('管理员-网站管理'),
    (0, common_1.Controller)('admin/websites'),
    (0, common_1.UseGuards)(jwt_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    __metadata("design:paramtypes", [websites_service_1.WebsitesService])
], AdminWebsitesController);
//# sourceMappingURL=admin-websites.controller.js.map