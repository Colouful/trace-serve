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
exports.SegmentsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const segments_service_1 = require("./segments.service");
const create_segment_dto_1 = require("./dto/create-segment.dto");
const update_segment_dto_1 = require("./dto/update-segment.dto");
const jwt_guard_1 = require("../../core/guard/jwt.guard");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
const websites_service_1 = require("../websites/websites.service");
let SegmentsController = class SegmentsController {
    constructor(segmentsService, websitesService) {
        this.segmentsService = segmentsService;
        this.websitesService = websitesService;
    }
    async findAll(websiteId, type, page, pageSize, search, user) {
        if (!(await this.websitesService.canViewWebsite(user, websiteId))) {
            throw new common_1.ForbiddenException();
        }
        return this.segmentsService.findAll(websiteId, type, page ? Number(page) : 1, pageSize ? Number(pageSize) : 20, search);
    }
    async findOne(websiteId, segmentId, user) {
        if (!(await this.websitesService.canViewWebsite(user, websiteId))) {
            throw new common_1.ForbiddenException();
        }
        return this.segmentsService.findOne(segmentId);
    }
    async updatePost(websiteId, segmentId, updateSegmentDto, user) {
        if (!(await this.websitesService.canUpdateWebsite(user, websiteId))) {
            throw new common_1.ForbiddenException();
        }
        return this.segmentsService.update(segmentId, updateSegmentDto);
    }
    async update(websiteId, segmentId, updateSegmentDto, user) {
        if (!(await this.websitesService.canUpdateWebsite(user, websiteId))) {
            throw new common_1.ForbiddenException();
        }
        return this.segmentsService.update(segmentId, updateSegmentDto);
    }
    async create(websiteId, createSegmentDto, user) {
        if (!(await this.websitesService.canUpdateWebsite(user, websiteId))) {
            throw new common_1.ForbiddenException();
        }
        return this.segmentsService.create(createSegmentDto, websiteId);
    }
    async remove(websiteId, segmentId, user) {
        if (!(await this.websitesService.canDeleteWebsite(user, websiteId))) {
            throw new common_1.ForbiddenException();
        }
        await this.segmentsService.remove(segmentId);
        return { success: true };
    }
};
exports.SegmentsController = SegmentsController;
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '获取分段列表' }),
    (0, common_1.Get)(),
    (0, swagger_1.ApiQuery)({ name: 'type', required: false, type: String }),
    (0, swagger_1.ApiQuery)({ name: 'page', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'pageSize', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'search', required: false, type: String }),
    __param(0, (0, common_1.Param)('websiteId')),
    __param(1, (0, common_1.Query)('type')),
    __param(2, (0, common_1.Query)('page')),
    __param(3, (0, common_1.Query)('pageSize')),
    __param(4, (0, common_1.Query)('search')),
    __param(5, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Number, Number, String, Object]),
    __metadata("design:returntype", Promise)
], SegmentsController.prototype, "findAll", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '获取单个分段' }),
    (0, common_1.Get)(':segmentId'),
    __param(0, (0, common_1.Param)('websiteId')),
    __param(1, (0, common_1.Param)('segmentId')),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", Promise)
], SegmentsController.prototype, "findOne", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '更新分段（POST方法）' }),
    (0, common_1.Post)(':segmentId'),
    __param(0, (0, common_1.Param)('websiteId')),
    __param(1, (0, common_1.Param)('segmentId')),
    __param(2, (0, common_1.Body)()),
    __param(3, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, update_segment_dto_1.UpdateSegmentDto, Object]),
    __metadata("design:returntype", Promise)
], SegmentsController.prototype, "updatePost", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '更新分段' }),
    (0, common_1.Put)(':segmentId'),
    __param(0, (0, common_1.Param)('websiteId')),
    __param(1, (0, common_1.Param)('segmentId')),
    __param(2, (0, common_1.Body)()),
    __param(3, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, update_segment_dto_1.UpdateSegmentDto, Object]),
    __metadata("design:returntype", Promise)
], SegmentsController.prototype, "update", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '创建分段' }),
    (0, common_1.Post)(),
    __param(0, (0, common_1.Param)('websiteId')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, create_segment_dto_1.CreateSegmentDto, Object]),
    __metadata("design:returntype", Promise)
], SegmentsController.prototype, "create", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '删除分段' }),
    (0, common_1.Delete)(':segmentId'),
    __param(0, (0, common_1.Param)('websiteId')),
    __param(1, (0, common_1.Param)('segmentId')),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", Promise)
], SegmentsController.prototype, "remove", null);
exports.SegmentsController = SegmentsController = __decorate([
    (0, swagger_1.ApiTags)('分段管理'),
    (0, common_1.Controller)('websites/:websiteId/segments'),
    (0, common_1.UseGuards)(jwt_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    __metadata("design:paramtypes", [segments_service_1.SegmentsService,
        websites_service_1.WebsitesService])
], SegmentsController);
//# sourceMappingURL=segments.controller.js.map