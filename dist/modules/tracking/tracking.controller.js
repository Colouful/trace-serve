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
exports.TrackingController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const jwt_guard_1 = require("../../core/guard/jwt.guard");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
const public_decorator_1 = require("../../common/public.decorator");
const websites_service_1 = require("../websites/websites.service");
const tracking_service_1 = require("./tracking.service");
const create_event_dictionary_dto_1 = require("./dto/create-event-dictionary.dto");
const update_event_dictionary_dto_1 = require("./dto/update-event-dictionary.dto");
const update_event_status_dto_1 = require("./dto/update-event-status.dto");
const batch_event_dictionary_dto_1 = require("./dto/batch-event-dictionary.dto");
const validate_event_dictionary_dto_1 = require("./dto/validate-event-dictionary.dto");
const create_event_param_dto_1 = require("./dto/create-event-param.dto");
const event_dictionary_entity_1 = require("../../entities/event-dictionary.entity");
let TrackingController = class TrackingController {
    constructor(trackingService, websitesService) {
        this.trackingService = trackingService;
        this.websitesService = websitesService;
    }
    normalizeWebsiteId(rawValue) {
        if (rawValue === undefined || rawValue === null) {
            throw new common_1.BadRequestException('website_id is required');
        }
        const normalized = typeof rawValue === 'string' ? rawValue : String(rawValue);
        const trimmed = normalized.trim();
        if (!trimmed) {
            throw new common_1.BadRequestException('website_id is required');
        }
        return trimmed;
    }
    async assertCanView(user, websiteId) {
        if (!(await this.websitesService.canViewWebsite(user, websiteId))) {
            throw new common_1.ForbiddenException();
        }
    }
    async assertCanUpdate(user, websiteId) {
        if (!(await this.websitesService.canUpdateWebsite(user, websiteId))) {
            throw new common_1.ForbiddenException();
        }
    }
    async assertCanDelete(user, websiteId) {
        if (!(await this.websitesService.canDeleteWebsite(user, websiteId))) {
            throw new common_1.ForbiddenException();
        }
    }
    resolveEnumValue(value, allowed, fieldName) {
        if (value === undefined || value === null || value === '') {
            return undefined;
        }
        if (!allowed.includes(value)) {
            throw new common_1.BadRequestException(`${fieldName} is invalid`);
        }
        return value;
    }
    parseUpdatedAfter(rawValue) {
        if (rawValue === undefined || rawValue === null || rawValue === '') {
            return undefined;
        }
        if (rawValue instanceof Date && !Number.isNaN(rawValue.getTime())) {
            return rawValue;
        }
        if (typeof rawValue === 'number') {
            const ms = rawValue < 1e12 ? rawValue * 1000 : rawValue;
            const date = new Date(ms);
            if (!Number.isNaN(date.getTime())) {
                return date;
            }
        }
        if (typeof rawValue === 'string') {
            const trimmed = rawValue.trim();
            if (!trimmed) {
                return undefined;
            }
            if (/^\d+$/.test(trimmed)) {
                const numeric = Number(trimmed);
                const ms = numeric < 1e12 ? numeric * 1000 : numeric;
                const date = new Date(ms);
                if (!Number.isNaN(date.getTime())) {
                    return date;
                }
            }
            const date = new Date(trimmed);
            if (!Number.isNaN(date.getTime())) {
                return date;
            }
        }
        throw new common_1.BadRequestException('updated_after is invalid');
    }
    async list(query, user) {
        const websiteId = this.normalizeWebsiteId(query.website_id || query.websiteId);
        await this.assertCanView(user, websiteId);
        const page = query.page ? Number(query.page) : 1;
        const pageSize = query.page_size ? Number(query.page_size) : 20;
        const status = this.resolveEnumValue(query.status, Object.values(event_dictionary_entity_1.EventDictionaryStatus), 'status');
        const eventType = this.resolveEnumValue(query.event_type, Object.values(event_dictionary_entity_1.EventDictionaryType), 'event_type');
        return this.trackingService.listEvents(websiteId, {
            page,
            pageSize,
            keyword: query.keyword,
            status,
            eventType,
        });
    }
    async search(query, user) {
        const websiteId = this.normalizeWebsiteId(query.website_id || query.websiteId);
        const search = typeof query.search === 'string' ? query.search.trim() : '';
        if (!search) {
            throw new common_1.BadRequestException('search is required');
        }
        await this.assertCanView(user, websiteId);
        const status = this.resolveEnumValue(query.status, Object.values(event_dictionary_entity_1.EventDictionaryStatus), 'status');
        const eventType = this.resolveEnumValue(query.event_type, Object.values(event_dictionary_entity_1.EventDictionaryType), 'event_type');
        const limit = query.limit ? Number(query.limit) : 20;
        return this.trackingService.searchEvents(websiteId, {
            search,
            limit,
            status,
            eventType,
        });
    }
    async getByKey(query, user) {
        const websiteId = this.normalizeWebsiteId(query.website_id || query.websiteId);
        const eventKey = query.event_key || query.eventKey;
        if (!eventKey || typeof eventKey !== 'string') {
            throw new common_1.BadRequestException('event_key is required');
        }
        await this.assertCanView(user, websiteId);
        return this.trackingService.findEventByKey(websiteId, eventKey.trim());
    }
    async batchQuery(dto, user) {
        const websiteId = this.normalizeWebsiteId(dto.websiteId);
        await this.assertCanView(user, websiteId);
        return this.trackingService.batchFindByKeys(websiteId, dto.eventKeys);
    }
    async getById(id, user) {
        const event = await this.trackingService.findEventById(id);
        await this.assertCanView(user, event.websiteId);
        return event;
    }
    async create(dto, user) {
        const websiteId = this.normalizeWebsiteId(dto.websiteId);
        await this.assertCanUpdate(user, websiteId);
        return this.trackingService.createEvent(dto, user?.userId);
    }
    async update(id, dto, user) {
        const event = await this.trackingService.findEventById(id);
        await this.assertCanUpdate(user, event.websiteId);
        return this.trackingService.updateEvent(id, dto, user?.userId);
    }
    async remove(id, user) {
        const event = await this.trackingService.findEventById(id);
        await this.assertCanDelete(user, event.websiteId);
        await this.trackingService.archiveEvent(id, user?.userId);
        return { success: true };
    }
    async updateStatus(id, dto, user) {
        const event = await this.trackingService.findEventById(id);
        await this.assertCanUpdate(user, event.websiteId);
        return this.trackingService.updateStatus(id, dto, user?.userId);
    }
    async disable(id, user) {
        const event = await this.trackingService.findEventById(id);
        await this.assertCanUpdate(user, event.websiteId);
        return this.trackingService.updateStatus(id, { status: event_dictionary_entity_1.EventDictionaryStatus.Deprecated }, user?.userId);
    }
    async enable(id, user) {
        const event = await this.trackingService.findEventById(id);
        await this.assertCanUpdate(user, event.websiteId);
        return this.trackingService.updateStatus(id, { status: event_dictionary_entity_1.EventDictionaryStatus.Active }, user?.userId);
    }
    async listParams(eventKey, query, user) {
        const websiteId = this.normalizeWebsiteId(query.website_id || query.websiteId);
        const normalizedEventKey = eventKey?.trim();
        if (!normalizedEventKey) {
            throw new common_1.BadRequestException('event_key is required');
        }
        await this.assertCanView(user, websiteId);
        return this.trackingService.listParams(websiteId, normalizedEventKey);
    }
    async createParam(eventKey, dto, user) {
        const websiteId = this.normalizeWebsiteId(dto.websiteId);
        const normalizedEventKey = eventKey?.trim();
        if (!normalizedEventKey) {
            throw new common_1.BadRequestException('event_key is required');
        }
        await this.assertCanUpdate(user, websiteId);
        return this.trackingService.createParam(normalizedEventKey, dto, user?.userId);
    }
    async validate(dto, user) {
        const websiteId = this.normalizeWebsiteId(dto.websiteId);
        await this.assertCanView(user, websiteId);
        return this.trackingService.validateKeys(websiteId, dto.eventKeys);
    }
    async getDictionary(query, user) {
        const websiteId = this.normalizeWebsiteId(query.website_id || query.websiteId);
        await this.assertCanView(user, websiteId);
        const status = this.resolveEnumValue(query.status, Object.values(event_dictionary_entity_1.EventDictionaryStatus), 'status');
        return this.trackingService.getDictionary(websiteId, status);
    }
    async getDictionaryMapping(query, user) {
        const websiteId = this.normalizeWebsiteId(query.website_id || query.websiteId);
        await this.assertCanView(user, websiteId);
        const status = this.resolveEnumValue(query.status, [event_dictionary_entity_1.EventDictionaryStatus.Active, event_dictionary_entity_1.EventDictionaryStatus.Deprecated], 'status');
        const updatedAfter = this.parseUpdatedAfter(query.updated_after);
        return this.trackingService.getDictionaryMapping(websiteId, {
            status,
            updatedAfter,
        });
    }
    async getActiveKeys(query, user) {
        const websiteId = this.normalizeWebsiteId(query.website_id || query.websiteId);
        return this.trackingService.getEventKeysByStatus(websiteId);
    }
    async audit(query, user) {
        const websiteId = this.normalizeWebsiteId(query.website_id || query.websiteId);
        await this.assertCanView(user, websiteId);
        const page = query.page ? Number(query.page) : 1;
        const pageSize = query.page_size ? Number(query.page_size) : 20;
        return this.trackingService.getAuditLogs(websiteId, page, pageSize, query.action, query.event_key);
    }
};
exports.TrackingController = TrackingController;
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '按 website_id 获取埋点列表' }),
    (0, common_1.Get)('events'),
    (0, swagger_1.ApiQuery)({ name: 'website_id', required: true, type: String }),
    (0, swagger_1.ApiQuery)({ name: 'page', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'page_size', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'keyword', required: false, type: String }),
    (0, swagger_1.ApiQuery)({ name: 'status', required: false, type: String }),
    (0, swagger_1.ApiQuery)({ name: 'event_type', required: false, type: String }),
    __param(0, (0, common_1.Query)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], TrackingController.prototype, "list", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '模糊搜索埋点' }),
    (0, common_1.Get)('events/search'),
    (0, swagger_1.ApiQuery)({ name: 'website_id', required: true, type: String }),
    (0, swagger_1.ApiQuery)({ name: 'search', required: true, type: String }),
    (0, swagger_1.ApiQuery)({ name: 'limit', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'status', required: false, type: String }),
    (0, swagger_1.ApiQuery)({ name: 'event_type', required: false, type: String }),
    __param(0, (0, common_1.Query)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], TrackingController.prototype, "search", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '根据 website_id + event_key 查询' }),
    (0, common_1.Get)('events/by-key'),
    (0, swagger_1.ApiQuery)({ name: 'website_id', required: true, type: String }),
    (0, swagger_1.ApiQuery)({ name: 'event_key', required: true, type: String }),
    __param(0, (0, common_1.Query)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], TrackingController.prototype, "getByKey", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '批量 key 查询（SDK / BI）' }),
    (0, common_1.Post)('events/batch'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [batch_event_dictionary_dto_1.BatchEventDictionaryDto, Object]),
    __metadata("design:returntype", Promise)
], TrackingController.prototype, "batchQuery", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '根据 id 查询埋点信息' }),
    (0, common_1.Get)('events/:id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], TrackingController.prototype, "getById", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '新增埋点事件' }),
    (0, common_1.Post)('events'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_event_dictionary_dto_1.CreateEventDictionaryDto, Object]),
    __metadata("design:returntype", Promise)
], TrackingController.prototype, "create", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '修改埋点事件（允许修改 event_key）' }),
    (0, common_1.Put)('events/:id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_event_dictionary_dto_1.UpdateEventDictionaryDto, Object]),
    __metadata("design:returntype", Promise)
], TrackingController.prototype, "update", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '软删除埋点事件' }),
    (0, common_1.Delete)('events/:id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], TrackingController.prototype, "remove", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '生命周期状态变更' }),
    (0, common_1.Post)('events/:id/status'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_event_status_dto_1.UpdateEventStatusDto, Object]),
    __metadata("design:returntype", Promise)
], TrackingController.prototype, "updateStatus", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '停用埋点事件（deprecated）' }),
    (0, common_1.Post)('events/:id/disable'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], TrackingController.prototype, "disable", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '启用埋点事件（active）' }),
    (0, common_1.Post)('events/:id/enable'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], TrackingController.prototype, "enable", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '查询埋点参数字典' }),
    (0, common_1.Get)('events/:eventKey/params'),
    (0, swagger_1.ApiQuery)({ name: 'website_id', required: true, type: String }),
    __param(0, (0, common_1.Param)('eventKey')),
    __param(1, (0, common_1.Query)()),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], TrackingController.prototype, "listParams", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '新增埋点参数' }),
    (0, common_1.Post)('events/:eventKey/params'),
    __param(0, (0, common_1.Param)('eventKey')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, create_event_param_dto_1.CreateEventParamDto, Object]),
    __metadata("design:returntype", Promise)
], TrackingController.prototype, "createParam", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Key 校验（CI / SDK 用）' }),
    (0, common_1.Post)('validate'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [validate_event_dictionary_dto_1.ValidateEventDictionaryDto, Object]),
    __metadata("design:returntype", Promise)
], TrackingController.prototype, "validate", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '字典全量同步' }),
    (0, common_1.Get)('dict'),
    (0, swagger_1.ApiQuery)({ name: 'website_id', required: true, type: String }),
    (0, swagger_1.ApiQuery)({ name: 'status', required: false, type: String }),
    __param(0, (0, common_1.Query)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], TrackingController.prototype, "getDictionary", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '获取埋点映射（按 website_id）' }),
    (0, common_1.Get)('dict/events'),
    (0, swagger_1.ApiQuery)({ name: 'website_id', required: true, type: String }),
    (0, swagger_1.ApiQuery)({ name: 'status', required: false, type: String }),
    (0, swagger_1.ApiQuery)({ name: 'updated_after', required: false, type: String }),
    __param(0, (0, common_1.Query)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], TrackingController.prototype, "getDictionaryMapping", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '获取生效埋点 Key 列表' }),
    (0, public_decorator_1.Public)(),
    (0, common_1.Get)('dict/keys'),
    (0, swagger_1.ApiQuery)({ name: 'website_id', required: true, type: String }),
    __param(0, (0, common_1.Query)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], TrackingController.prototype, "getActiveKeys", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '审计日志' }),
    (0, common_1.Get)('audit'),
    (0, swagger_1.ApiQuery)({ name: 'website_id', required: true, type: String }),
    (0, swagger_1.ApiQuery)({ name: 'page', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'page_size', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'action', required: false, type: String }),
    (0, swagger_1.ApiQuery)({ name: 'event_key', required: false, type: String }),
    __param(0, (0, common_1.Query)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], TrackingController.prototype, "audit", null);
exports.TrackingController = TrackingController = __decorate([
    (0, swagger_1.ApiTags)('埋点字典'),
    (0, common_1.Controller)('tracking'),
    (0, common_1.UseGuards)(jwt_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    __metadata("design:paramtypes", [tracking_service_1.TrackingService,
        websites_service_1.WebsitesService])
], TrackingController);
//# sourceMappingURL=tracking.controller.js.map