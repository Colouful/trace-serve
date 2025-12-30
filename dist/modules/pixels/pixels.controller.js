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
exports.PixelsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const pixels_service_1 = require("./pixels.service");
const create_pixel_dto_1 = require("./dto/create-pixel.dto");
const update_pixel_dto_1 = require("./dto/update-pixel.dto");
const jwt_guard_1 = require("../../core/guard/jwt.guard");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
const websites_service_1 = require("../websites/websites.service");
let PixelsController = class PixelsController {
    constructor(pixelsService, websitesService) {
        this.pixelsService = pixelsService;
        this.websitesService = websitesService;
    }
    async findAll(page, pageSize, search, user) {
        return this.pixelsService.findAll(user.userId, page ? Number(page) : 1, pageSize ? Number(pageSize) : 20, search);
    }
    async findOne(pixelId, user) {
        if (!(await this.pixelsService.canViewPixel(user, pixelId))) {
            throw new common_1.ForbiddenException();
        }
        return this.pixelsService.findOne(pixelId);
    }
    async create(createPixelDto, user) {
        if ((createPixelDto.teamId &&
            !(await this.websitesService.canCreateTeamWebsite(user, createPixelDto.teamId))) ||
            !(await this.websitesService.canCreateWebsite(user))) {
            throw new common_1.ForbiddenException();
        }
        return this.pixelsService.create(createPixelDto, user.userId);
    }
    async update(pixelId, updatePixelDto, user) {
        if (!(await this.pixelsService.canUpdatePixel(user, pixelId))) {
            throw new common_1.ForbiddenException();
        }
        return this.pixelsService.update(pixelId, updatePixelDto);
    }
    async delete(pixelId, user) {
        if (!(await this.pixelsService.canDeletePixel(user, pixelId))) {
            throw new common_1.ForbiddenException();
        }
        await this.pixelsService.delete(pixelId);
        return { message: 'Pixel deleted successfully' };
    }
};
exports.PixelsController = PixelsController;
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '获取像素列表' }),
    (0, common_1.Get)(),
    (0, swagger_1.ApiQuery)({ name: 'page', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'pageSize', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'search', required: false, type: String }),
    __param(0, (0, common_1.Query)('page')),
    __param(1, (0, common_1.Query)('pageSize')),
    __param(2, (0, common_1.Query)('search')),
    __param(3, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Number, String, Object]),
    __metadata("design:returntype", Promise)
], PixelsController.prototype, "findAll", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '获取单个像素信息' }),
    (0, common_1.Get)(':pixelId'),
    __param(0, (0, common_1.Param)('pixelId')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], PixelsController.prototype, "findOne", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '创建像素' }),
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_pixel_dto_1.CreatePixelDto, Object]),
    __metadata("design:returntype", Promise)
], PixelsController.prototype, "create", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '更新像素信息' }),
    (0, common_1.Post)(':pixelId'),
    __param(0, (0, common_1.Param)('pixelId')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_pixel_dto_1.UpdatePixelDto, Object]),
    __metadata("design:returntype", Promise)
], PixelsController.prototype, "update", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '删除像素' }),
    (0, common_1.Delete)(':pixelId'),
    __param(0, (0, common_1.Param)('pixelId')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], PixelsController.prototype, "delete", null);
exports.PixelsController = PixelsController = __decorate([
    (0, swagger_1.ApiTags)('像素管理'),
    (0, common_1.Controller)('pixels'),
    (0, common_1.UseGuards)(jwt_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    __metadata("design:paramtypes", [pixels_service_1.PixelsService,
        websites_service_1.WebsitesService])
], PixelsController);
//# sourceMappingURL=pixels.controller.js.map