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
exports.LinksController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const links_service_1 = require("./links.service");
const create_link_dto_1 = require("./dto/create-link.dto");
const update_link_dto_1 = require("./dto/update-link.dto");
const jwt_guard_1 = require("../../core/guard/jwt.guard");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
const websites_service_1 = require("../websites/websites.service");
const send_service_1 = require("../send/send.service");
const public_decorator_1 = require("../../common/public.decorator");
let LinksController = class LinksController {
    constructor(linksService, websitesService, sendService) {
        this.linksService = linksService;
        this.websitesService = websitesService;
        this.sendService = sendService;
    }
    async redirect(slug, request, res) {
        try {
            const link = await this.linksService.findBySlug(slug);
            try {
                const protocol = request.protocol || 'http';
                const host = request.get('host') || '';
                const fullUrl = `${protocol}://${host}${request.originalUrl || request.url}`;
                const payload = {
                    type: 'event',
                    payload: {
                        link: link.id,
                        url: fullUrl,
                        referrer: request.headers.referer || request.headers.referrer || null,
                        userAgent: request.headers['user-agent'] || null,
                        ip: request.headers['x-forwarded-for']
                            ?.split(',')[0]
                            ?.trim() ||
                            request.ip ||
                            null,
                    },
                };
                await this.sendService.sendEvent(payload, request);
            }
            catch (error) {
                console.error('Failed to log link click event:', error);
            }
            return res.redirect(302, link.url);
        }
        catch (error) {
            if (error instanceof common_1.NotFoundException) {
                throw error;
            }
            throw error;
        }
    }
    async findAll(page, pageSize, search, user) {
        return this.linksService.findAll(user.userId, page ? Number(page) : 1, pageSize ? Number(pageSize) : 20, search);
    }
    async findOne(linkId, user) {
        if (!(await this.linksService.canViewLink(user, linkId))) {
            throw new common_1.ForbiddenException();
        }
        return this.linksService.findOne(linkId);
    }
    async create(createLinkDto, user) {
        if ((createLinkDto.teamId &&
            !(await this.websitesService.canCreateTeamWebsite(user, createLinkDto.teamId))) ||
            !(await this.websitesService.canCreateWebsite(user))) {
            throw new common_1.ForbiddenException();
        }
        return this.linksService.create(createLinkDto, user.userId);
    }
    async update(linkId, updateLinkDto, user) {
        if (!(await this.linksService.canUpdateLink(user, linkId))) {
            throw new common_1.ForbiddenException();
        }
        return this.linksService.update(linkId, updateLinkDto);
    }
    async delete(linkId, user) {
        if (!(await this.linksService.canDeleteLink(user, linkId))) {
            throw new common_1.ForbiddenException();
        }
        await this.linksService.delete(linkId);
        return { message: 'Link deleted successfully' };
    }
};
exports.LinksController = LinksController;
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '链接重定向（公开接口）' }),
    (0, public_decorator_1.Public)(),
    (0, common_1.Get)('q/:slug'),
    __param(0, (0, common_1.Param)('slug')),
    __param(1, (0, common_1.Req)()),
    __param(2, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], LinksController.prototype, "redirect", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '获取链接列表' }),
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
], LinksController.prototype, "findAll", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '获取单个链接信息' }),
    (0, common_1.Get)(':linkId'),
    __param(0, (0, common_1.Param)('linkId')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], LinksController.prototype, "findOne", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '创建链接' }),
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_link_dto_1.CreateLinkDto, Object]),
    __metadata("design:returntype", Promise)
], LinksController.prototype, "create", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '更新链接信息' }),
    (0, common_1.Post)(':linkId'),
    __param(0, (0, common_1.Param)('linkId')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_link_dto_1.UpdateLinkDto, Object]),
    __metadata("design:returntype", Promise)
], LinksController.prototype, "update", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '删除链接' }),
    (0, common_1.Delete)(':linkId'),
    __param(0, (0, common_1.Param)('linkId')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], LinksController.prototype, "delete", null);
exports.LinksController = LinksController = __decorate([
    (0, swagger_1.ApiTags)('链接管理'),
    (0, common_1.Controller)('links'),
    (0, common_1.UseGuards)(jwt_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    __metadata("design:paramtypes", [links_service_1.LinksService,
        websites_service_1.WebsitesService,
        send_service_1.SendService])
], LinksController);
//# sourceMappingURL=links.controller.js.map