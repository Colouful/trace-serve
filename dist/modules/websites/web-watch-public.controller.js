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
exports.WebWatchPublicController = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const swagger_1 = require("@nestjs/swagger");
const public_decorator_1 = require("../../common/public.decorator");
const websites_stats_service_1 = require("./websites-stats.service");
const websites_analytics_service_1 = require("./websites-analytics.service");
const segment_entity_1 = require("../../entities/segment.entity");
const date_util_1 = require("../../common/utils/date.util");
let WebWatchPublicController = class WebWatchPublicController {
    constructor(websitesStatsService, websitesAnalyticsService, segmentRepository) {
        this.websitesStatsService = websitesStatsService;
        this.websitesAnalyticsService = websitesAnalyticsService;
        this.segmentRepository = segmentRepository;
    }
    buildSegmentFilters(segment) {
        if (!segment?.parameters) {
            return {};
        }
        const filters = segment.parameters?.filters;
        const filterObject = {};
        if (Array.isArray(filters)) {
            filters.forEach((filter) => {
                if (!filter?.name)
                    return;
                const value = filter?.value;
                if (value === undefined || value === null || value === '')
                    return;
                const operator = filter?.operator;
                filterObject[filter.name] = operator ? `${operator}.${value}` : value;
            });
        }
        else if (filters && typeof filters === 'object') {
            Object.assign(filterObject, filters);
        }
        if (segment.type === 'cohort') {
            const action = segment.parameters?.action;
            if (action?.type && action?.value) {
                if (action.type === 'path') {
                    filterObject.path = `eq.${action.value}`;
                }
                else if (action.type === 'event') {
                    filterObject.event = `eq.${action.value}`;
                }
            }
        }
        return filterObject;
    }
    async resolveFilters(websiteId, query = {}) {
        const segmentIds = [query?.segment, query?.cohort].filter(Boolean);
        if (!segmentIds.length) {
            return query || {};
        }
        let mergedFilters = {};
        for (const segmentId of segmentIds) {
            const segment = await this.segmentRepository.findOne({
                where: { id: segmentId, websiteId },
            });
            if (segment) {
                mergedFilters = { ...mergedFilters, ...this.buildSegmentFilters(segment) };
            }
        }
        return { ...mergedFilters, ...(query || {}) };
    }
    parseDataKind(raw) {
        const v = (raw || '').toLowerCase();
        if (v === 'stats' || v === 'events' || v === 'sessions') {
            return v;
        }
        throw new common_1.BadRequestException('Query parameter "data" is required and must be one of: stats, events, sessions');
    }
    async getPublicWebWatch(websiteId, dataParam, startAt, endAt, page, pageSize, search, eventType, userName, tenantName, userNameAlias, tenantNameAlias, query) {
        const kind = this.parseDataKind(dataParam);
        const filters = await this.resolveFilters(websiteId, query || {});
        if (kind === 'stats') {
            const startDate = startAt
                ? new Date(startAt)
                : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
            const endDate = endAt ? new Date(endAt) : new Date();
            const statsPayload = await this.websitesStatsService.getWebsiteStats(websiteId, startDate, endDate, filters);
            const { startDate: compareStartDate, endDate: compareEndDate } = (0, date_util_1.getCompareDate)('prev', startDate, endDate);
            const comparison = await this.websitesStatsService.getWebsiteStats(websiteId, compareStartDate, compareEndDate, filters);
            return { ...statsPayload, comparison };
        }
        if (kind === 'events') {
            const startDate = startAt
                ? new Date(startAt)
                : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
            const endDate = endAt ? new Date(endAt) : new Date();
            return this.websitesAnalyticsService.getWebsiteEvents(websiteId, startDate, endDate, page ? Number(page) : 1, pageSize ? Number(pageSize) : 20, search, eventType ? Number(eventType) : undefined, filters);
        }
        const startDate = startAt
            ? new Date(startAt)
            : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
        const endDate = endAt ? new Date(endAt) : new Date();
        const resolvedUserName = userName ?? userNameAlias;
        const resolvedTenantName = tenantName ?? tenantNameAlias;
        return this.websitesAnalyticsService.getWebsiteSessions(websiteId, startDate, endDate, page ? Number(page) : 1, pageSize ? Number(pageSize) : 20, search, resolvedUserName, resolvedTenantName, filters);
    }
};
exports.WebWatchPublicController = WebWatchPublicController;
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '公开埋点数据（免登录）。与 /api/websites/:websiteId 下 stats / events / sessions 能力一致，通过 data 区分类型',
    }),
    (0, common_1.Get)(':websiteId'),
    (0, swagger_1.ApiQuery)({
        name: 'data',
        required: true,
        enum: ['stats', 'events', 'sessions'],
        description: '数据类型：stats 概览 | events 事件列表 | sessions 会话列表',
    }),
    (0, swagger_1.ApiQuery)({ name: 'startAt', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'endAt', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'page', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'pageSize', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'search', required: false, type: String }),
    (0, swagger_1.ApiQuery)({ name: 'eventType', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'user_name', required: false, type: String }),
    (0, swagger_1.ApiQuery)({ name: 'tenant_name', required: false, type: String }),
    (0, swagger_1.ApiQuery)({ name: 'userName', required: false, type: String }),
    (0, swagger_1.ApiQuery)({ name: 'tenantName', required: false, type: String }),
    __param(0, (0, common_1.Param)('websiteId')),
    __param(1, (0, common_1.Query)('data')),
    __param(2, (0, common_1.Query)('startAt')),
    __param(3, (0, common_1.Query)('endAt')),
    __param(4, (0, common_1.Query)('page')),
    __param(5, (0, common_1.Query)('pageSize')),
    __param(6, (0, common_1.Query)('search')),
    __param(7, (0, common_1.Query)('eventType')),
    __param(8, (0, common_1.Query)('user_name')),
    __param(9, (0, common_1.Query)('tenant_name')),
    __param(10, (0, common_1.Query)('userName')),
    __param(11, (0, common_1.Query)('tenantName')),
    __param(12, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Number, Number, Number, Number, String, Number, String, String, String, String, Object]),
    __metadata("design:returntype", Promise)
], WebWatchPublicController.prototype, "getPublicWebWatch", null);
exports.WebWatchPublicController = WebWatchPublicController = __decorate([
    (0, swagger_1.ApiTags)('Web Watch 公开数据'),
    (0, public_decorator_1.Public)(),
    (0, common_1.Controller)('public/web-watch'),
    __param(2, (0, typeorm_1.InjectRepository)(segment_entity_1.Segment)),
    __metadata("design:paramtypes", [websites_stats_service_1.WebsitesStatsService,
        websites_analytics_service_1.WebsitesAnalyticsService, Function])
], WebWatchPublicController);
//# sourceMappingURL=web-watch-public.controller.js.map