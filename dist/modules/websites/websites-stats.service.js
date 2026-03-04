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
exports.WebsitesStatsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const website_event_entity_1 = require("../../entities/website-event.entity");
const session_entity_1 = require("../../entities/session.entity");
const Constants_1 = require("../../constant/Constants");
let WebsitesStatsService = class WebsitesStatsService {
    constructor(websiteEventRepository, sessionRepository) {
        this.websiteEventRepository = websiteEventRepository;
        this.sessionRepository = sessionRepository;
    }
    normalizeFilters(raw = {}) {
        const filters = {};
        const keys = [
            'path',
            'referrer',
            'title',
            'query',
            'hostname',
            'tag',
            'event',
            'browser',
            'os',
            'device',
            'country',
            'region',
            'city',
        ];
        keys.forEach((key) => {
            const value = raw?.[key];
            if (value !== undefined && value !== null && value !== '') {
                filters[key] = value;
            }
        });
        return filters;
    }
    parseFilterValue(value) {
        if (typeof value !== 'string') {
            return { operator: 'eq', value };
        }
        const operatorValues = ['eq', 'neq', 'c', 'dnc', 'gt', 'lt', 'gte', 'lte'];
        const regex = new RegExp(`^(${operatorValues.join('|')})\\.(.*)$`);
        const match = value.match(regex);
        if (!match) {
            return { operator: 'eq', value };
        }
        return { operator: match[1], value: match[2] };
    }
    hasSessionFilters(filters) {
        return ['browser', 'os', 'device', 'country', 'region', 'city'].some((key) => filters[key] !== undefined && filters[key] !== null && filters[key] !== '');
    }
    applyFiltersToQueryBuilder(queryBuilder, filters, options = {}) {
        const eventAlias = options.eventAlias || 'event';
        const sessionAlias = options.sessionAlias || 'session';
        const eventColumns = {
            path: `${eventAlias}.urlPath`,
            referrer: `${eventAlias}.referrerDomain`,
            title: `${eventAlias}.pageTitle`,
            query: `${eventAlias}.urlQuery`,
            hostname: `${eventAlias}.hostname`,
            tag: `${eventAlias}.tag`,
            event: `${eventAlias}.eventName`,
        };
        const sessionColumns = {
            browser: `${sessionAlias}.browser`,
            os: `${sessionAlias}.os`,
            device: `${sessionAlias}.device`,
            country: `${sessionAlias}.country`,
            region: `${sessionAlias}.region`,
            city: `${sessionAlias}.city`,
        };
        let index = 0;
        const addCondition = (column, operator, rawValue) => {
            if (rawValue === undefined || rawValue === null || rawValue === '') {
                return;
            }
            const paramKey = `filter_${index++}`;
            let condition = '';
            let value = rawValue;
            switch (operator) {
                case 'c':
                    condition = `${column} LIKE :${paramKey}`;
                    value = `%${rawValue}%`;
                    break;
                case 'dnc':
                    condition = `${column} NOT LIKE :${paramKey}`;
                    value = `%${rawValue}%`;
                    break;
                case 'neq':
                    condition = `${column} != :${paramKey}`;
                    value = rawValue;
                    break;
                case 'gt':
                    condition = `${column} > :${paramKey}`;
                    value = rawValue;
                    break;
                case 'lt':
                    condition = `${column} < :${paramKey}`;
                    value = rawValue;
                    break;
                case 'gte':
                    condition = `${column} >= :${paramKey}`;
                    value = rawValue;
                    break;
                case 'lte':
                    condition = `${column} <= :${paramKey}`;
                    value = rawValue;
                    break;
                default:
                    condition = `${column} = :${paramKey}`;
                    value = rawValue;
            }
            queryBuilder.andWhere(condition, { [paramKey]: value });
        };
        Object.entries(filters).forEach(([key, rawValue]) => {
            const column = eventColumns[key] || sessionColumns[key];
            if (!column) {
                return;
            }
            const { operator, value } = this.parseFilterValue(rawValue);
            addCondition(column, operator, value);
        });
    }
    async getWebsiteStats(websiteId, startDate, endDate, filters = {}) {
        const normalizedFilters = this.normalizeFilters(filters);
        const needJoinSession = this.hasSessionFilters(normalizedFilters);
        const queryBuilder = this.websiteEventRepository
            .createQueryBuilder('event')
            .select('event.sessionId', 'sessionId')
            .addSelect('event.visitId', 'visitId')
            .addSelect('MIN(event.createdAt)', 'minTime')
            .addSelect('MAX(event.createdAt)', 'maxTime')
            .addSelect('COUNT(*)', 'count')
            .where('event.websiteId = :websiteId', { websiteId })
            .andWhere('event.createdAt BETWEEN :startDate AND :endDate', {
            startDate,
            endDate,
        })
            .andWhere('event.eventType != :eventType', { eventType: 2 })
            .groupBy('event.sessionId')
            .addGroupBy('event.visitId');
        if (needJoinSession) {
            queryBuilder.innerJoin('session', 'session', 'session.session_id = event.session_id AND session.website_id = event.website_id');
        }
        this.applyFiltersToQueryBuilder(queryBuilder, normalizedFilters, {
            eventAlias: 'event',
            sessionAlias: 'session',
        });
        const events = await queryBuilder.getRawMany();
        const pageviews = events.reduce((sum, e) => sum + Number(e.count), 0);
        const visitors = new Set(events.map((e) => e.sessionId)).size;
        const visits = new Set(events.map((e) => e.visitId)).size;
        const bounces = events.filter((e) => Number(e.count) === 1).length;
        const totaltime = events.reduce((sum, e) => {
            const minTime = new Date(e.minTime);
            const maxTime = new Date(e.maxTime);
            return sum + Math.floor((maxTime.getTime() - minTime.getTime()) / 1000);
        }, 0);
        return {
            pageviews,
            visitors,
            visits,
            bounces,
            totaltime,
        };
    }
    async getWebsiteDateRange(websiteId) {
        const result = await this.websiteEventRepository
            .createQueryBuilder('event')
            .select('MIN(event.createdAt)', 'startDate')
            .addSelect('MAX(event.createdAt)', 'endDate')
            .where('event.websiteId = :websiteId', { websiteId })
            .andWhere('event.createdAt >= :startDate', {
            startDate: new Date(Constants_1.DEFAULT_RESET_DATE),
        })
            .getRawOne();
        return result || null;
    }
};
exports.WebsitesStatsService = WebsitesStatsService;
exports.WebsitesStatsService = WebsitesStatsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(website_event_entity_1.WebsiteEvent)),
    __param(1, (0, typeorm_1.InjectRepository)(session_entity_1.Session)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], WebsitesStatsService);
//# sourceMappingURL=websites-stats.service.js.map