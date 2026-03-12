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
exports.WebsitesController = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const swagger_1 = require("@nestjs/swagger");
const websites_service_1 = require("./websites.service");
const websites_stats_service_1 = require("./websites-stats.service");
const websites_analytics_service_1 = require("./websites-analytics.service");
const create_website_dto_1 = require("./dto/create-website.dto");
const update_website_dto_1 = require("./dto/update-website.dto");
const transfer_website_dto_1 = require("./dto/transfer-website.dto");
const jwt_guard_1 = require("../../core/guard/jwt.guard");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
const date_util_1 = require("../../common/utils/date.util");
const segment_entity_1 = require("../../entities/segment.entity");
let WebsitesController = class WebsitesController {
    constructor(websitesService, websitesStatsService, websitesAnalyticsService, segmentRepository) {
        this.websitesService = websitesService;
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
    async findAll(page, pageSize, search, orderBy, includeTeams, user) {
        return this.websitesService.findAll(user.userId, page ? Number(page) : 1, pageSize ? Number(pageSize) : 20, search, orderBy || 'name', includeTeams === true);
    }
    async findOne(websiteId, user) {
        const shareToken = user?.shareToken;
        if (!(await this.websitesService.canViewWebsite(user, websiteId, shareToken))) {
            throw new common_1.ForbiddenException();
        }
        return this.websitesService.findOne(websiteId);
    }
    async create(createWebsiteDto, user) {
        if ((createWebsiteDto.teamId &&
            !(await this.websitesService.canCreateTeamWebsite(user, createWebsiteDto.teamId))) ||
            !(await this.websitesService.canCreateWebsite(user))) {
            throw new common_1.ForbiddenException();
        }
        return this.websitesService.create(createWebsiteDto, user.userId);
    }
    async update(websiteId, updateWebsiteDto, user) {
        if (!(await this.websitesService.canUpdateWebsite(user, websiteId))) {
            throw new common_1.ForbiddenException();
        }
        return this.websitesService.update(websiteId, updateWebsiteDto);
    }
    async delete(websiteId, user) {
        if (!(await this.websitesService.canDeleteWebsite(user, websiteId))) {
            throw new common_1.ForbiddenException();
        }
        await this.websitesService.delete(websiteId);
        return { message: 'Website deleted successfully' };
    }
    async reset(websiteId, user) {
        if (!(await this.websitesService.canUpdateWebsite(user, websiteId))) {
            throw new common_1.ForbiddenException();
        }
        return this.websitesService.reset(websiteId);
    }
    async transfer(websiteId, transferDto, user) {
        if (transferDto.userId) {
            if (!(await this.websitesService.canTransferWebsiteToUser(user, websiteId, transferDto.userId))) {
                throw new common_1.ForbiddenException();
            }
        }
        else if (transferDto.teamId) {
            if (!(await this.websitesService.canTransferWebsiteToTeam(user, websiteId, transferDto.teamId))) {
                throw new common_1.ForbiddenException();
            }
        }
        else {
            throw new common_1.ForbiddenException('Either userId or teamId must be provided');
        }
        return this.websitesService.transfer(websiteId, transferDto);
    }
    async getStats(websiteId, startAt, endAt, query, user) {
        const shareToken = user?.shareToken;
        if (!(await this.websitesService.canViewWebsite(user, websiteId, shareToken))) {
            throw new common_1.ForbiddenException();
        }
        const startDate = startAt
            ? new Date(startAt)
            : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
        const endDate = endAt ? new Date(endAt) : new Date();
        const filters = await this.resolveFilters(websiteId, query || {});
        const data = await this.websitesStatsService.getWebsiteStats(websiteId, startDate, endDate, filters);
        const { startDate: compareStartDate, endDate: compareEndDate } = (0, date_util_1.getCompareDate)('prev', startDate, endDate);
        const comparison = await this.websitesStatsService.getWebsiteStats(websiteId, compareStartDate, compareEndDate, filters);
        return { ...data, comparison };
    }
    async getDateRange(websiteId, user) {
        const shareToken = user?.shareToken;
        if (!(await this.websitesService.canViewWebsite(user, websiteId, shareToken))) {
            throw new common_1.ForbiddenException();
        }
        return this.websitesStatsService.getWebsiteDateRange(websiteId);
    }
    async getActiveVisitors(websiteId, user) {
        const shareToken = user?.shareToken;
        if (!(await this.websitesService.canViewWebsite(user, websiteId, shareToken))) {
            throw new common_1.ForbiddenException();
        }
        return this.websitesAnalyticsService.getActiveVisitors(websiteId);
    }
    async getPageviews(websiteId, startAt, endAt, unit, compare, query, user) {
        const shareToken = user?.shareToken;
        if (!(await this.websitesService.canViewWebsite(user, websiteId, shareToken))) {
            throw new common_1.ForbiddenException();
        }
        const startDate = startAt
            ? new Date(startAt)
            : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
        const endDate = endAt ? new Date(endAt) : new Date();
        const filters = await this.resolveFilters(websiteId, query || {});
        const [pageviews, sessions] = await Promise.all([
            this.websitesAnalyticsService.getPageviewStats(websiteId, startDate, endDate, unit || 'day', filters),
            this.websitesAnalyticsService.getSessionStats(websiteId, startDate, endDate, unit || 'day', filters),
        ]);
        if (compare) {
            const { startDate: compareStartDate, endDate: compareEndDate } = (0, date_util_1.getCompareDate)(compare, startDate, endDate);
            const [comparePageviews, compareSessions] = await Promise.all([
                this.websitesAnalyticsService.getPageviewStats(websiteId, compareStartDate, compareEndDate, unit || 'day', filters),
                this.websitesAnalyticsService.getSessionStats(websiteId, compareStartDate, compareEndDate, unit || 'day', filters),
            ]);
            return {
                pageviews,
                sessions,
                startDate,
                endDate,
                compare: {
                    pageviews: comparePageviews,
                    sessions: compareSessions,
                    startDate: compareStartDate,
                    endDate: compareEndDate,
                },
            };
        }
        return { pageviews, sessions };
    }
    async getWeeklyTraffic(websiteId, startAt, endAt, query, user) {
        const shareToken = user?.shareToken;
        if (!(await this.websitesService.canViewWebsite(user, websiteId, shareToken))) {
            throw new common_1.ForbiddenException();
        }
        const startDate = new Date(startAt);
        const endDate = new Date(endAt);
        const filters = await this.resolveFilters(websiteId, query || {});
        return this.websitesAnalyticsService.getWeeklyTraffic(websiteId, startDate, endDate, filters);
    }
    async getSessionStats(websiteId, startAt, endAt, query, user) {
        const shareToken = user?.shareToken;
        if (!(await this.websitesService.canViewWebsite(user, websiteId, shareToken))) {
            throw new common_1.ForbiddenException();
        }
        const startDate = new Date(startAt);
        const endDate = new Date(endAt);
        const filters = await this.resolveFilters(websiteId, query || {});
        const stats = await this.websitesAnalyticsService.getWebsiteSessionStats(websiteId, startDate, endDate, filters);
        return Object.keys(stats).reduce((obj, key) => {
            obj[key] = { value: stats[key] || 0 };
            return obj;
        }, {});
    }
    async getSessions(websiteId, startAt, endAt, page, pageSize, search, userName, tenantName, userNameAlias, tenantNameAlias, query, user) {
        const shareToken = user?.shareToken;
        if (!(await this.websitesService.canViewWebsite(user, websiteId, shareToken))) {
            throw new common_1.ForbiddenException();
        }
        const startDate = startAt
            ? new Date(startAt)
            : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
        const endDate = endAt ? new Date(endAt) : new Date();
        const filters = await this.resolveFilters(websiteId, query || {});
        const resolvedUserName = userName ?? userNameAlias;
        const resolvedTenantName = tenantName ?? tenantNameAlias;
        return this.websitesAnalyticsService.getWebsiteSessions(websiteId, startDate, endDate, page ? Number(page) : 1, pageSize ? Number(pageSize) : 20, search, resolvedUserName, resolvedTenantName, filters);
    }
    async getSession(websiteId, sessionId, user) {
        const shareToken = user?.shareToken;
        if (!(await this.websitesService.canViewWebsite(user, websiteId, shareToken))) {
            throw new common_1.ForbiddenException();
        }
        return this.websitesAnalyticsService.getWebsiteSession(websiteId, sessionId);
    }
    async getEvents(websiteId, startAt, endAt, page, pageSize, search, eventType, query, user) {
        const shareToken = user?.shareToken;
        if (!(await this.websitesService.canViewWebsite(user, websiteId, shareToken))) {
            throw new common_1.ForbiddenException();
        }
        const startDate = startAt
            ? new Date(startAt)
            : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
        const endDate = endAt ? new Date(endAt) : new Date();
        const filters = await this.resolveFilters(websiteId, query || {});
        return this.websitesAnalyticsService.getWebsiteEvents(websiteId, startDate, endDate, page ? Number(page) : 1, pageSize ? Number(pageSize) : 20, search, eventType ? Number(eventType) : undefined, filters);
    }
    async getEventsSeries(websiteId, startAt, endAt, unit, timezone, query, user) {
        const shareToken = user?.shareToken;
        if (!(await this.websitesService.canViewWebsite(user, websiteId, shareToken))) {
            throw new common_1.ForbiddenException();
        }
        const startDate = startAt
            ? new Date(startAt)
            : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
        const endDate = endAt ? new Date(endAt) : new Date();
        const filters = await this.resolveFilters(websiteId, query || {});
        return this.websitesAnalyticsService.getEventStats(websiteId, startDate, endDate, unit || 'day', filters);
    }
    async getMetrics(websiteId, type, startAt, endAt, limit, offset, search, path, referrer, title, country, browser, os, device, query, user) {
        const shareToken = user?.shareToken;
        if (!(await this.websitesService.canViewWebsite(user, websiteId, shareToken))) {
            throw new common_1.ForbiddenException();
        }
        const startDate = startAt
            ? new Date(startAt)
            : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
        const endDate = endAt ? new Date(endAt) : new Date();
        const SESSION_COLUMNS = [
            'browser',
            'os',
            'device',
            'screen',
            'language',
            'country',
            'region',
            'city',
        ];
        const EVENT_COLUMNS = [
            'path',
            'entry',
            'exit',
            'referrer',
            'domain',
            'title',
            'query',
            'event',
            'tag',
            'hostname',
        ];
        const baseFilters = {
            ...(query || {}),
            path,
            referrer,
            title,
            country,
            browser,
            os,
            device,
        };
        const filters = await this.resolveFilters(websiteId, baseFilters);
        if (SESSION_COLUMNS.includes(type)) {
            return this.websitesAnalyticsService.getSessionMetrics(websiteId, type, startDate, endDate, limit ? Number(limit) : 500, offset ? Number(offset) : 0, filters);
        }
        if (EVENT_COLUMNS.includes(type)) {
            if (type === 'event') {
                return this.websitesAnalyticsService.getEventMetrics(websiteId, type, startDate, endDate, limit ? Number(limit) : 500, offset ? Number(offset) : 0, filters);
            }
            else {
                return this.websitesAnalyticsService.getPageviewMetrics(websiteId, type, startDate, endDate, limit ? Number(limit) : 500, offset ? Number(offset) : 0, filters);
            }
        }
        if (type === 'channel') {
            return this.websitesAnalyticsService.getChannelMetrics(websiteId, startDate, endDate, filters);
        }
        throw new common_1.ForbiddenException('Invalid metric type');
    }
    async getExpandedMetrics(websiteId, type, startAt, endAt, unit, timezone, limit, offset, query, user) {
        const shareToken = user?.shareToken;
        if (!(await this.websitesService.canViewWebsite(user, websiteId, shareToken))) {
            throw new common_1.ForbiddenException();
        }
        const startDate = startAt
            ? new Date(startAt)
            : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
        const endDate = endAt ? new Date(endAt) : new Date();
        const filters = await this.resolveFilters(websiteId, query || {});
        return this.websitesAnalyticsService.getExpandedMetrics(websiteId, type, startDate, endDate, unit || 'day', limit ? Number(limit) : 500, offset ? Number(offset) : 0, filters);
    }
    async getValues(websiteId, type, startAt, endAt, search, user) {
        const shareToken = user?.shareToken;
        if (!(await this.websitesService.canViewWebsite(user, websiteId, shareToken))) {
            throw new common_1.ForbiddenException();
        }
        const startDate = startAt
            ? new Date(startAt)
            : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
        const endDate = endAt ? new Date(endAt) : new Date();
        const columnMap = {
            browser: 'browser',
            os: 'os',
            device: 'device',
            screen: 'screen',
            language: 'language',
            country: 'country',
            region: 'region',
            city: 'city',
            path: 'urlPath',
            referrer: 'referrerDomain',
            domain: 'referrerDomain',
            hostname: 'hostname',
            title: 'pageTitle',
            query: 'urlQuery',
            event: 'eventName',
            tag: 'tag',
            userName: 'userName',
            tenantName: 'tenantName',
        };
        const column = columnMap[type];
        if (!column) {
            throw new common_1.ForbiddenException('Invalid type');
        }
        return this.websitesAnalyticsService.getValues(websiteId, column, startDate, endDate, search);
    }
    async getSessionActivity(websiteId, sessionId, startAt, endAt, user) {
        const shareToken = user?.shareToken;
        if (!(await this.websitesService.canViewWebsite(user, websiteId, shareToken))) {
            throw new common_1.ForbiddenException();
        }
        const startDate = new Date(startAt);
        const endDate = new Date(endAt);
        return this.websitesAnalyticsService.getSessionActivity(websiteId, sessionId, startDate, endDate);
    }
    async getSessionProperties(websiteId, sessionId, user) {
        const shareToken = user?.shareToken;
        if (!(await this.websitesService.canViewWebsite(user, websiteId, shareToken))) {
            throw new common_1.ForbiddenException();
        }
        return this.websitesAnalyticsService.getSessionData(websiteId, sessionId);
    }
    async getEventDataEvents(websiteId, startAt, endAt, event, user) {
        const shareToken = user?.shareToken;
        if (!(await this.websitesService.canViewWebsite(user, websiteId, shareToken))) {
            throw new common_1.ForbiddenException();
        }
        const startDate = new Date(startAt);
        const endDate = new Date(endAt);
        return this.websitesAnalyticsService.getEventDataEvents(websiteId, startDate, endDate, event);
    }
    async getEventDataStats(websiteId, startAt, endAt, user) {
        const shareToken = user?.shareToken;
        if (!(await this.websitesService.canViewWebsite(user, websiteId, shareToken))) {
            throw new common_1.ForbiddenException();
        }
        const startDate = new Date(startAt);
        const endDate = new Date(endAt);
        return this.websitesAnalyticsService.getEventDataStats(websiteId, startDate, endDate);
    }
    async getEventDataProperties(websiteId, startAt, endAt, user) {
        const shareToken = user?.shareToken;
        if (!(await this.websitesService.canViewWebsite(user, websiteId, shareToken))) {
            throw new common_1.ForbiddenException();
        }
        const startDate = new Date(startAt);
        const endDate = new Date(endAt);
        return this.websitesAnalyticsService.getEventDataProperties(websiteId, startDate, endDate);
    }
    async getEventDataValues(websiteId, startAt, endAt, propertyName, event, user) {
        const shareToken = user?.shareToken;
        if (!(await this.websitesService.canViewWebsite(user, websiteId, shareToken))) {
            throw new common_1.ForbiddenException();
        }
        const startDate = new Date(startAt);
        const endDate = new Date(endAt);
        return this.websitesAnalyticsService.getEventDataValues(websiteId, propertyName, startDate, endDate, event);
    }
    async getEventDataFields(websiteId, startAt, endAt, user) {
        const shareToken = user?.shareToken;
        if (!(await this.websitesService.canViewWebsite(user, websiteId, shareToken))) {
            throw new common_1.ForbiddenException();
        }
        const startDate = new Date(startAt);
        const endDate = new Date(endAt);
        return this.websitesAnalyticsService.getEventDataFields(websiteId, startDate, endDate);
    }
    async getEventData(websiteId, eventId, user) {
        const shareToken = user?.shareToken;
        if (!(await this.websitesService.canViewWebsite(user, websiteId, shareToken))) {
            throw new common_1.ForbiddenException();
        }
        return this.websitesAnalyticsService.getEventData(websiteId, eventId);
    }
    async getSessionDataProperties(websiteId, user) {
        const shareToken = user?.shareToken;
        if (!(await this.websitesService.canViewWebsite(user, websiteId, shareToken))) {
            throw new common_1.ForbiddenException();
        }
        return this.websitesAnalyticsService.getSessionDataProperties(websiteId);
    }
    async getSessionDataValues(websiteId, propertyName, user) {
        const shareToken = user?.shareToken;
        if (!(await this.websitesService.canViewWebsite(user, websiteId, shareToken))) {
            throw new common_1.ForbiddenException();
        }
        return this.websitesAnalyticsService.getSessionDataValues(websiteId, propertyName);
    }
    async export(websiteId, startAt, endAt, user) {
        const shareToken = user?.shareToken;
        if (!(await this.websitesService.canViewWebsite(user, websiteId, shareToken))) {
            throw new common_1.ForbiddenException();
        }
        const startDate = startAt
            ? new Date(startAt)
            : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
        const endDate = endAt ? new Date(endAt) : new Date();
        const [events, pages, referrers, browsers, os, devices, countries] = await Promise.all([
            this.websitesAnalyticsService.getEventMetrics(websiteId, 'event', startDate, endDate, 1000, 0),
            this.websitesAnalyticsService.getPageviewMetrics(websiteId, 'path', startDate, endDate, 1000, 0),
            this.websitesAnalyticsService.getPageviewMetrics(websiteId, 'referrer', startDate, endDate, 1000, 0),
            this.websitesAnalyticsService.getSessionMetrics(websiteId, 'browser', startDate, endDate, 1000, 0),
            this.websitesAnalyticsService.getSessionMetrics(websiteId, 'os', startDate, endDate, 1000, 0),
            this.websitesAnalyticsService.getSessionMetrics(websiteId, 'device', startDate, endDate, 1000, 0),
            this.websitesAnalyticsService.getSessionMetrics(websiteId, 'country', startDate, endDate, 1000, 0),
        ]);
        const toCSV = (data, headers) => {
            const rows = [headers.join(',')];
            data.forEach((item) => {
                rows.push(headers.map((h) => item[h] || '').join(','));
            });
            return rows.join('\n');
        };
        const csvData = {
            events: toCSV(events, ['x', 'y']),
            pages: toCSV(pages, ['x', 'y']),
            referrers: toCSV(referrers, ['x', 'y']),
            browsers: toCSV(browsers, ['x', 'y']),
            os: toCSV(os, ['x', 'y']),
            devices: toCSV(devices, ['x', 'y']),
            countries: toCSV(countries, ['x', 'y']),
        };
        return csvData;
    }
};
exports.WebsitesController = WebsitesController;
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '获取网站列表' }),
    (0, common_1.Get)(),
    (0, swagger_1.ApiQuery)({ name: 'page', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'pageSize', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'search', required: false, type: String }),
    (0, swagger_1.ApiQuery)({ name: 'orderBy', required: false, type: String }),
    (0, swagger_1.ApiQuery)({ name: 'includeTeams', required: false, type: Boolean }),
    __param(0, (0, common_1.Query)('page')),
    __param(1, (0, common_1.Query)('pageSize')),
    __param(2, (0, common_1.Query)('search')),
    __param(3, (0, common_1.Query)('orderBy')),
    __param(4, (0, common_1.Query)('includeTeams')),
    __param(5, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Number, String, String, Boolean, Object]),
    __metadata("design:returntype", Promise)
], WebsitesController.prototype, "findAll", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '获取单个网站信息' }),
    (0, common_1.Get)(':websiteId'),
    __param(0, (0, common_1.Param)('websiteId')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WebsitesController.prototype, "findOne", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '创建网站' }),
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_website_dto_1.CreateWebsiteDto, Object]),
    __metadata("design:returntype", Promise)
], WebsitesController.prototype, "create", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '更新网站信息' }),
    (0, common_1.Post)(':websiteId'),
    __param(0, (0, common_1.Param)('websiteId')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_website_dto_1.UpdateWebsiteDto, Object]),
    __metadata("design:returntype", Promise)
], WebsitesController.prototype, "update", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '删除网站' }),
    (0, common_1.Delete)(':websiteId'),
    __param(0, (0, common_1.Param)('websiteId')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WebsitesController.prototype, "delete", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '重置网站数据' }),
    (0, common_1.Post)(':websiteId/reset'),
    __param(0, (0, common_1.Param)('websiteId')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WebsitesController.prototype, "reset", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '转移网站' }),
    (0, common_1.Post)(':websiteId/transfer'),
    __param(0, (0, common_1.Param)('websiteId')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, transfer_website_dto_1.TransferWebsiteDto, Object]),
    __metadata("design:returntype", Promise)
], WebsitesController.prototype, "transfer", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '获取网站统计' }),
    (0, common_1.Get)(':websiteId/stats'),
    (0, swagger_1.ApiQuery)({ name: 'startAt', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'endAt', required: false, type: Number }),
    __param(0, (0, common_1.Param)('websiteId')),
    __param(1, (0, common_1.Query)('startAt')),
    __param(2, (0, common_1.Query)('endAt')),
    __param(3, (0, common_1.Query)()),
    __param(4, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number, Number, Object, Object]),
    __metadata("design:returntype", Promise)
], WebsitesController.prototype, "getStats", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '获取网站日期范围' }),
    (0, common_1.Get)(':websiteId/daterange'),
    __param(0, (0, common_1.Param)('websiteId')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WebsitesController.prototype, "getDateRange", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '获取活跃访客数' }),
    (0, common_1.Get)(':websiteId/active'),
    __param(0, (0, common_1.Param)('websiteId')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WebsitesController.prototype, "getActiveVisitors", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '获取页面浏览量统计' }),
    (0, common_1.Get)(':websiteId/pageviews'),
    (0, swagger_1.ApiQuery)({ name: 'startAt', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'endAt', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'unit', required: false, type: String }),
    (0, swagger_1.ApiQuery)({ name: 'compare', required: false, type: String }),
    __param(0, (0, common_1.Param)('websiteId')),
    __param(1, (0, common_1.Query)('startAt')),
    __param(2, (0, common_1.Query)('endAt')),
    __param(3, (0, common_1.Query)('unit')),
    __param(4, (0, common_1.Query)('compare')),
    __param(5, (0, common_1.Query)()),
    __param(6, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number, Number, String, String, Object, Object]),
    __metadata("design:returntype", Promise)
], WebsitesController.prototype, "getPageviews", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '获取每周流量' }),
    (0, common_1.Get)(':websiteId/sessions/weekly'),
    (0, swagger_1.ApiQuery)({ name: 'startAt', required: true, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'endAt', required: true, type: Number }),
    __param(0, (0, common_1.Param)('websiteId')),
    __param(1, (0, common_1.Query)('startAt')),
    __param(2, (0, common_1.Query)('endAt')),
    __param(3, (0, common_1.Query)()),
    __param(4, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number, Number, Object, Object]),
    __metadata("design:returntype", Promise)
], WebsitesController.prototype, "getWeeklyTraffic", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '获取会话统计' }),
    (0, common_1.Get)(':websiteId/sessions/stats'),
    (0, swagger_1.ApiQuery)({ name: 'startAt', required: true, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'endAt', required: true, type: Number }),
    __param(0, (0, common_1.Param)('websiteId')),
    __param(1, (0, common_1.Query)('startAt')),
    __param(2, (0, common_1.Query)('endAt')),
    __param(3, (0, common_1.Query)()),
    __param(4, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number, Number, Object, Object]),
    __metadata("design:returntype", Promise)
], WebsitesController.prototype, "getSessionStats", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '获取会话列表' }),
    (0, common_1.Get)(':websiteId/sessions'),
    (0, swagger_1.ApiQuery)({ name: 'startAt', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'endAt', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'page', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'pageSize', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'search', required: false, type: String }),
    (0, swagger_1.ApiQuery)({ name: 'user_name', required: false, type: String }),
    (0, swagger_1.ApiQuery)({ name: 'tenant_name', required: false, type: String }),
    __param(0, (0, common_1.Param)('websiteId')),
    __param(1, (0, common_1.Query)('startAt')),
    __param(2, (0, common_1.Query)('endAt')),
    __param(3, (0, common_1.Query)('page')),
    __param(4, (0, common_1.Query)('pageSize')),
    __param(5, (0, common_1.Query)('search')),
    __param(6, (0, common_1.Query)('user_name')),
    __param(7, (0, common_1.Query)('tenant_name')),
    __param(8, (0, common_1.Query)('userName')),
    __param(9, (0, common_1.Query)('tenantName')),
    __param(10, (0, common_1.Query)()),
    __param(11, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number, Number, Number, Number, String, String, String, String, String, Object, Object]),
    __metadata("design:returntype", Promise)
], WebsitesController.prototype, "getSessions", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '获取单个会话详情' }),
    (0, common_1.Get)(':websiteId/sessions/:sessionId'),
    __param(0, (0, common_1.Param)('websiteId')),
    __param(1, (0, common_1.Param)('sessionId')),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", Promise)
], WebsitesController.prototype, "getSession", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '获取事件列表' }),
    (0, common_1.Get)(':websiteId/events'),
    (0, swagger_1.ApiQuery)({ name: 'startAt', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'endAt', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'page', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'pageSize', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'search', required: false, type: String }),
    (0, swagger_1.ApiQuery)({ name: 'eventType', required: false, type: Number }),
    __param(0, (0, common_1.Param)('websiteId')),
    __param(1, (0, common_1.Query)('startAt')),
    __param(2, (0, common_1.Query)('endAt')),
    __param(3, (0, common_1.Query)('page')),
    __param(4, (0, common_1.Query)('pageSize')),
    __param(5, (0, common_1.Query)('search')),
    __param(6, (0, common_1.Query)('eventType')),
    __param(7, (0, common_1.Query)()),
    __param(8, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number, Number, Number, Number, String, Number, Object, Object]),
    __metadata("design:returntype", Promise)
], WebsitesController.prototype, "getEvents", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '获取事件统计系列数据' }),
    (0, common_1.Get)(':websiteId/events/series'),
    (0, swagger_1.ApiQuery)({ name: 'startAt', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'endAt', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'unit', required: false, type: String }),
    (0, swagger_1.ApiQuery)({ name: 'timezone', required: false, type: String }),
    __param(0, (0, common_1.Param)('websiteId')),
    __param(1, (0, common_1.Query)('startAt')),
    __param(2, (0, common_1.Query)('endAt')),
    __param(3, (0, common_1.Query)('unit')),
    __param(4, (0, common_1.Query)('timezone')),
    __param(5, (0, common_1.Query)()),
    __param(6, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number, Number, String, String, Object, Object]),
    __metadata("design:returntype", Promise)
], WebsitesController.prototype, "getEventsSeries", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '获取指标数据' }),
    (0, common_1.Get)(':websiteId/metrics'),
    (0, swagger_1.ApiQuery)({ name: 'type', required: true, type: String }),
    (0, swagger_1.ApiQuery)({ name: 'startAt', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'endAt', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'limit', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'offset', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'search', required: false, type: String }),
    (0, swagger_1.ApiQuery)({ name: 'path', required: false, type: String }),
    (0, swagger_1.ApiQuery)({ name: 'referrer', required: false, type: String }),
    (0, swagger_1.ApiQuery)({ name: 'title', required: false, type: String }),
    (0, swagger_1.ApiQuery)({ name: 'country', required: false, type: String }),
    (0, swagger_1.ApiQuery)({ name: 'browser', required: false, type: String }),
    (0, swagger_1.ApiQuery)({ name: 'os', required: false, type: String }),
    (0, swagger_1.ApiQuery)({ name: 'device', required: false, type: String }),
    __param(0, (0, common_1.Param)('websiteId')),
    __param(1, (0, common_1.Query)('type')),
    __param(2, (0, common_1.Query)('startAt')),
    __param(3, (0, common_1.Query)('endAt')),
    __param(4, (0, common_1.Query)('limit')),
    __param(5, (0, common_1.Query)('offset')),
    __param(6, (0, common_1.Query)('search')),
    __param(7, (0, common_1.Query)('path')),
    __param(8, (0, common_1.Query)('referrer')),
    __param(9, (0, common_1.Query)('title')),
    __param(10, (0, common_1.Query)('country')),
    __param(11, (0, common_1.Query)('browser')),
    __param(12, (0, common_1.Query)('os')),
    __param(13, (0, common_1.Query)('device')),
    __param(14, (0, common_1.Query)()),
    __param(15, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Number, Number, Number, Number, String, String, String, String, String, String, String, String, Object, Object]),
    __metadata("design:returntype", Promise)
], WebsitesController.prototype, "getMetrics", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '获取展开的指标数据' }),
    (0, common_1.Get)(':websiteId/metrics/expanded'),
    (0, swagger_1.ApiQuery)({ name: 'type', required: true, type: String }),
    (0, swagger_1.ApiQuery)({ name: 'startAt', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'endAt', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'unit', required: false, type: String }),
    (0, swagger_1.ApiQuery)({ name: 'timezone', required: false, type: String }),
    (0, swagger_1.ApiQuery)({ name: 'limit', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'offset', required: false, type: Number }),
    __param(0, (0, common_1.Param)('websiteId')),
    __param(1, (0, common_1.Query)('type')),
    __param(2, (0, common_1.Query)('startAt')),
    __param(3, (0, common_1.Query)('endAt')),
    __param(4, (0, common_1.Query)('unit')),
    __param(5, (0, common_1.Query)('timezone')),
    __param(6, (0, common_1.Query)('limit')),
    __param(7, (0, common_1.Query)('offset')),
    __param(8, (0, common_1.Query)()),
    __param(9, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Number, Number, String, String, Number, Number, Object, Object]),
    __metadata("design:returntype", Promise)
], WebsitesController.prototype, "getExpandedMetrics", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '获取值列表' }),
    (0, common_1.Get)(':websiteId/values'),
    (0, swagger_1.ApiQuery)({ name: 'type', required: true, type: String }),
    (0, swagger_1.ApiQuery)({ name: 'startAt', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'endAt', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'search', required: false, type: String }),
    __param(0, (0, common_1.Param)('websiteId')),
    __param(1, (0, common_1.Query)('type')),
    __param(2, (0, common_1.Query)('startAt')),
    __param(3, (0, common_1.Query)('endAt')),
    __param(4, (0, common_1.Query)('search')),
    __param(5, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Number, Number, String, Object]),
    __metadata("design:returntype", Promise)
], WebsitesController.prototype, "getValues", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '获取会话活动' }),
    (0, common_1.Get)(':websiteId/sessions/:sessionId/activity'),
    (0, swagger_1.ApiQuery)({ name: 'startAt', required: true, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'endAt', required: true, type: Number }),
    __param(0, (0, common_1.Param)('websiteId')),
    __param(1, (0, common_1.Param)('sessionId')),
    __param(2, (0, common_1.Query)('startAt')),
    __param(3, (0, common_1.Query)('endAt')),
    __param(4, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Number, Number, Object]),
    __metadata("design:returntype", Promise)
], WebsitesController.prototype, "getSessionActivity", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '获取会话属性' }),
    (0, common_1.Get)(':websiteId/sessions/:sessionId/properties'),
    __param(0, (0, common_1.Param)('websiteId')),
    __param(1, (0, common_1.Param)('sessionId')),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", Promise)
], WebsitesController.prototype, "getSessionProperties", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '获取事件数据事件列表' }),
    (0, common_1.Get)(':websiteId/event-data/events'),
    (0, swagger_1.ApiQuery)({ name: 'startAt', required: true, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'endAt', required: true, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'event', required: false, type: String }),
    __param(0, (0, common_1.Param)('websiteId')),
    __param(1, (0, common_1.Query)('startAt')),
    __param(2, (0, common_1.Query)('endAt')),
    __param(3, (0, common_1.Query)('event')),
    __param(4, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number, Number, String, Object]),
    __metadata("design:returntype", Promise)
], WebsitesController.prototype, "getEventDataEvents", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '获取事件数据统计' }),
    (0, common_1.Get)(':websiteId/event-data/stats'),
    (0, swagger_1.ApiQuery)({ name: 'startAt', required: true, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'endAt', required: true, type: Number }),
    __param(0, (0, common_1.Param)('websiteId')),
    __param(1, (0, common_1.Query)('startAt')),
    __param(2, (0, common_1.Query)('endAt')),
    __param(3, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number, Number, Object]),
    __metadata("design:returntype", Promise)
], WebsitesController.prototype, "getEventDataStats", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '获取事件数据属性' }),
    (0, common_1.Get)(':websiteId/event-data/properties'),
    (0, swagger_1.ApiQuery)({ name: 'startAt', required: true, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'endAt', required: true, type: Number }),
    __param(0, (0, common_1.Param)('websiteId')),
    __param(1, (0, common_1.Query)('startAt')),
    __param(2, (0, common_1.Query)('endAt')),
    __param(3, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number, Number, Object]),
    __metadata("design:returntype", Promise)
], WebsitesController.prototype, "getEventDataProperties", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '获取事件数据值' }),
    (0, common_1.Get)(':websiteId/event-data/values'),
    (0, swagger_1.ApiQuery)({ name: 'startAt', required: true, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'endAt', required: true, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'event', required: false, type: String }),
    (0, swagger_1.ApiQuery)({ name: 'propertyName', required: true, type: String }),
    __param(0, (0, common_1.Param)('websiteId')),
    __param(1, (0, common_1.Query)('startAt')),
    __param(2, (0, common_1.Query)('endAt')),
    __param(3, (0, common_1.Query)('propertyName')),
    __param(4, (0, common_1.Query)('event')),
    __param(5, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number, Number, String, String, Object]),
    __metadata("design:returntype", Promise)
], WebsitesController.prototype, "getEventDataValues", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '获取事件数据字段' }),
    (0, common_1.Get)(':websiteId/event-data/fields'),
    (0, swagger_1.ApiQuery)({ name: 'startAt', required: true, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'endAt', required: true, type: Number }),
    __param(0, (0, common_1.Param)('websiteId')),
    __param(1, (0, common_1.Query)('startAt')),
    __param(2, (0, common_1.Query)('endAt')),
    __param(3, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number, Number, Object]),
    __metadata("design:returntype", Promise)
], WebsitesController.prototype, "getEventDataFields", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '获取事件数据详情' }),
    (0, common_1.Get)(':websiteId/event-data/:eventId'),
    __param(0, (0, common_1.Param)('websiteId')),
    __param(1, (0, common_1.Param)('eventId')),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", Promise)
], WebsitesController.prototype, "getEventData", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '获取会话数据属性' }),
    (0, common_1.Get)(':websiteId/session-data/properties'),
    __param(0, (0, common_1.Param)('websiteId')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WebsitesController.prototype, "getSessionDataProperties", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '获取会话数据值' }),
    (0, common_1.Get)(':websiteId/session-data/values'),
    (0, swagger_1.ApiQuery)({ name: 'propertyName', required: true, type: String }),
    __param(0, (0, common_1.Param)('websiteId')),
    __param(1, (0, common_1.Query)('propertyName')),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", Promise)
], WebsitesController.prototype, "getSessionDataValues", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '导出数据' }),
    (0, common_1.Get)(':websiteId/export'),
    (0, swagger_1.ApiQuery)({ name: 'startAt', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'endAt', required: false, type: Number }),
    __param(0, (0, common_1.Param)('websiteId')),
    __param(1, (0, common_1.Query)('startAt')),
    __param(2, (0, common_1.Query)('endAt')),
    __param(3, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number, Number, Object]),
    __metadata("design:returntype", Promise)
], WebsitesController.prototype, "export", null);
exports.WebsitesController = WebsitesController = __decorate([
    (0, swagger_1.ApiTags)('网站管理'),
    (0, common_1.Controller)('websites'),
    (0, common_1.UseGuards)(jwt_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    __param(3, (0, typeorm_1.InjectRepository)(segment_entity_1.Segment)),
    __metadata("design:paramtypes", [websites_service_1.WebsitesService,
        websites_stats_service_1.WebsitesStatsService,
        websites_analytics_service_1.WebsitesAnalyticsService, Function])
], WebsitesController);
//# sourceMappingURL=websites.controller.js.map