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
exports.WebsitesAnalyticsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const website_event_entity_1 = require("../../entities/website-event.entity");
const session_entity_1 = require("../../entities/session.entity");
const event_data_entity_1 = require("../../entities/event-data.entity");
const session_data_entity_1 = require("../../entities/session-data.entity");
const date_fns_util_1 = require("../../common/utils/date-fns.util");
const EventTypes_1 = require("../../constant/EventTypes");
let WebsitesAnalyticsService = class WebsitesAnalyticsService {
    constructor(websiteEventRepository, sessionRepository, eventDataRepository, sessionDataRepository, dataSource) {
        this.websiteEventRepository = websiteEventRepository;
        this.sessionRepository = sessionRepository;
        this.eventDataRepository = eventDataRepository;
        this.sessionDataRepository = sessionDataRepository;
        this.dataSource = dataSource;
    }
    normalizeFilters(raw = {}) {
        const filters = {};
        const normalizedRaw = { ...(raw || {}) };
        if (normalizedRaw.source !== undefined &&
            normalizedRaw.referrer === undefined) {
            normalizedRaw.referrer = normalizedRaw.source;
        }
        if (normalizedRaw.userName !== undefined &&
            normalizedRaw.user_name === undefined) {
            normalizedRaw.user_name = normalizedRaw.userName;
        }
        if (normalizedRaw.tenantName !== undefined &&
            normalizedRaw.tenant_name === undefined) {
            normalizedRaw.tenant_name = normalizedRaw.tenantName;
        }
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
            const value = normalizedRaw?.[key];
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
        return ['browser', 'os', 'device', 'country', 'region', 'city'].some((key) => filters[key] !== undefined &&
            filters[key] !== null &&
            filters[key] !== '');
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
    buildSqlFilterConditions(filters, options = {}) {
        const eventAlias = options.eventAlias || 'website_event';
        const sessionAlias = options.sessionAlias || 'session';
        const eventColumns = {
            path: `${eventAlias}.url_path`,
            referrer: `${eventAlias}.referrer_domain`,
            title: `${eventAlias}.page_title`,
            query: `${eventAlias}.url_query`,
            hostname: `${eventAlias}.hostname`,
            tag: `${eventAlias}.tag`,
            event: `${eventAlias}.event_name`,
        };
        const sessionColumns = {
            browser: `${sessionAlias}.browser`,
            os: `${sessionAlias}.os`,
            device: `${sessionAlias}.device`,
            country: `${sessionAlias}.country`,
            region: `${sessionAlias}.region`,
            city: `${sessionAlias}.city`,
        };
        const conditions = [];
        const params = [];
        const addCondition = (column, operator, rawValue) => {
            if (rawValue === undefined || rawValue === null || rawValue === '') {
                return;
            }
            let condition = '';
            let value = rawValue;
            switch (operator) {
                case 'c':
                    condition = `${column} LIKE ?`;
                    value = `%${rawValue}%`;
                    break;
                case 'dnc':
                    condition = `${column} NOT LIKE ?`;
                    value = `%${rawValue}%`;
                    break;
                case 'neq':
                    condition = `${column} != ?`;
                    value = rawValue;
                    break;
                case 'gt':
                    condition = `${column} > ?`;
                    value = rawValue;
                    break;
                case 'lt':
                    condition = `${column} < ?`;
                    value = rawValue;
                    break;
                case 'gte':
                    condition = `${column} >= ?`;
                    value = rawValue;
                    break;
                case 'lte':
                    condition = `${column} <= ?`;
                    value = rawValue;
                    break;
                default:
                    condition = `${column} = ?`;
                    value = rawValue;
            }
            conditions.push(condition);
            params.push(value);
        };
        Object.entries(filters).forEach(([key, rawValue]) => {
            const column = eventColumns[key] || sessionColumns[key];
            if (!column) {
                return;
            }
            const { operator, value } = this.parseFilterValue(rawValue);
            addCondition(column, operator, value);
        });
        return {
            conditionSql: conditions.length ? ` AND ${conditions.join(' AND ')}` : '',
            params,
        };
    }
    async getActiveVisitors(websiteId) {
        const startDate = (0, date_fns_util_1.subMinutes)(new Date(), 5);
        const result = await this.websiteEventRepository
            .createQueryBuilder('event')
            .select('COUNT(DISTINCT event.session_id)', 'visitors')
            .where('event.website_id = :websiteId', { websiteId })
            .andWhere('event.created_at >= :startDate', { startDate })
            .getRawOne();
        return result || { visitors: 0 };
    }
    async getPageviewStats(websiteId, startDate, endDate, unit = 'day', filters = {}) {
        let dateFormat = '';
        switch (unit) {
            case 'minute':
                dateFormat = "DATE_FORMAT(event.created_at, '%Y-%m-%d %H:%i:00')";
                break;
            case 'hour':
                dateFormat = "DATE_FORMAT(event.created_at, '%Y-%m-%d %H:00:00')";
                break;
            case 'day':
                dateFormat = "DATE_FORMAT(event.created_at, '%Y-%m-%d')";
                break;
            case 'month':
                dateFormat = "DATE_FORMAT(event.created_at, '%Y-%m')";
                break;
            default:
                dateFormat = "DATE_FORMAT(event.created_at, '%Y-%m-%d')";
        }
        const normalizedFilters = this.normalizeFilters(filters);
        const needJoinSession = this.hasSessionFilters(normalizedFilters);
        const queryBuilder = this.websiteEventRepository
            .createQueryBuilder('event')
            .select(dateFormat, 'x')
            .addSelect('COUNT(*)', 'y')
            .where('event.website_id = :websiteId', { websiteId })
            .andWhere('event.created_at BETWEEN :startDate AND :endDate', {
            startDate,
            endDate,
        })
            .andWhere('event.event_type != :eventType', { eventType: 2 })
            .groupBy('x')
            .orderBy('x', 'ASC');
        if (needJoinSession) {
            queryBuilder.innerJoin('session', 'session', 'session.session_id = event.session_id AND session.website_id = event.website_id');
        }
        this.applyFiltersToQueryBuilder(queryBuilder, normalizedFilters, {
            eventAlias: 'event',
            sessionAlias: 'session',
        });
        const results = await queryBuilder.getRawMany();
        return results.map((r) => ({ x: r.x, y: Number(r.y) }));
    }
    async getSessionStats(websiteId, startDate, endDate, unit = 'day', filters = {}) {
        let dateFormat = '';
        switch (unit) {
            case 'minute':
                dateFormat = "DATE_FORMAT(event.created_at, '%Y-%m-%d %H:%i:00')";
                break;
            case 'hour':
                dateFormat = "DATE_FORMAT(event.created_at, '%Y-%m-%d %H:00:00')";
                break;
            case 'day':
                dateFormat = "DATE_FORMAT(event.created_at, '%Y-%m-%d')";
                break;
            case 'month':
                dateFormat = "DATE_FORMAT(event.created_at, '%Y-%m')";
                break;
            default:
                dateFormat = "DATE_FORMAT(event.created_at, '%Y-%m-%d')";
        }
        const normalizedFilters = this.normalizeFilters(filters);
        const needJoinSession = this.hasSessionFilters(normalizedFilters);
        const queryBuilder = this.websiteEventRepository
            .createQueryBuilder('event')
            .select(dateFormat, 'x')
            .addSelect('COUNT(DISTINCT event.session_id)', 'y')
            .where('event.website_id = :websiteId', { websiteId })
            .andWhere('event.created_at BETWEEN :startDate AND :endDate', {
            startDate,
            endDate,
        })
            .andWhere('event.event_type != :eventType', { eventType: 2 })
            .groupBy('x')
            .orderBy('x', 'ASC');
        if (needJoinSession) {
            queryBuilder.innerJoin('session', 'session', 'session.session_id = event.session_id AND session.website_id = event.website_id');
        }
        this.applyFiltersToQueryBuilder(queryBuilder, normalizedFilters, {
            eventAlias: 'event',
            sessionAlias: 'session',
        });
        const results = await queryBuilder.getRawMany();
        return results.map((r) => ({ x: r.x, y: Number(r.y) }));
    }
    async getValues(websiteId, column, startDate, endDate, search) {
        const SESSION_DATA_KEYS = ['userName', 'tenantName'];
        if (SESSION_DATA_KEYS.includes(column)) {
            return this.getSessionDataValueList(websiteId, column, startDate, endDate, search);
        }
        const SESSION_COLUMNS = [
            'browser',
            'os',
            'device',
            'screen',
            'language',
            'country',
            'city',
            'region',
        ];
        const isSessionColumn = SESSION_COLUMNS.includes(column);
        if (column === 'urlPath') {
            let pathSearchCondition = '';
            const pathParams = [
                startDate,
                endDate,
                websiteId,
                startDate,
                endDate,
            ];
            if (search) {
                pathSearchCondition = `AND (we.url_path LIKE ? OR IFNULL(we.page_title, '') LIKE ?)`;
                const q = `%${search}%`;
                pathParams.push(q, q);
            }
            const pathQuery = `
        SELECT we.url_path as value,
               (
                 SELECT we2.page_title
                 FROM website_event we2
                 WHERE we2.website_id = we.website_id
                   AND we2.url_path = we.url_path
                   AND we2.created_at BETWEEN ? AND ?
                 ORDER BY we2.created_at DESC
                 LIMIT 1
               ) as pageTitle,
               COUNT(*) as count
        FROM website_event we
        WHERE we.website_id = ?
          AND we.created_at BETWEEN ? AND ?
          ${pathSearchCondition}
        GROUP BY we.website_id, we.url_path
        ORDER BY count DESC
        LIMIT 10
      `;
            const pathResults = await this.dataSource.query(pathQuery, pathParams);
            return pathResults.map((r) => ({
                value: r.value,
                count: Number(r.count),
                pageTitle: r.pageTitle || null,
            }));
        }
        if (column === 'urlQuery') {
            let querySearchCondition = '';
            const queryParams = [
                startDate,
                endDate,
                websiteId,
                startDate,
                endDate,
            ];
            if (search) {
                querySearchCondition = `AND (we.url_query LIKE ? OR IFNULL(we.page_title, '') LIKE ?)`;
                const q = `%${search}%`;
                queryParams.push(q, q);
            }
            const urlQuerySql = `
        SELECT we.url_query as value,
               (
                 SELECT we2.page_title
                 FROM website_event we2
                 WHERE we2.website_id = we.website_id
                   AND we2.url_query <=> we.url_query
                   AND we2.created_at BETWEEN ? AND ?
                 ORDER BY we2.created_at DESC
                 LIMIT 1
               ) as pageTitle,
               COUNT(*) as count
        FROM website_event we
        WHERE we.website_id = ?
          AND we.created_at BETWEEN ? AND ?
          ${querySearchCondition}
        GROUP BY we.website_id, we.url_query
        ORDER BY count DESC
        LIMIT 10
      `;
            const urlQueryResults = await this.dataSource.query(urlQuerySql, queryParams);
            return urlQueryResults.map((r) => ({
                value: r.value,
                count: Number(r.count),
                pageTitle: r.pageTitle || null,
            }));
        }
        const columnMap = {
            referrerDomain: 'referrer_domain',
            urlPath: 'url_path',
            urlQuery: 'url_query',
            referrerPath: 'referrer_path',
            referrerQuery: 'referrer_query',
            pageTitle: 'page_title',
            eventType: 'event_type',
            eventName: 'event_name',
            websiteId: 'website_id',
            sessionId: 'session_id',
            visitId: 'visit_id',
            createdAt: 'created_at',
            hostname: 'hostname',
            tag: 'tag',
        };
        const dbColumn = columnMap[column] || column;
        const selectColumn = isSessionColumn
            ? `session.${dbColumn}`
            : `website_event.${dbColumn}`;
        let excludeDomain = '';
        if (column === 'referrer_domain' || column === 'referrerDomain') {
            excludeDomain =
                "AND website_event.referrer_domain != website_event.hostname AND website_event.referrer_domain != ''";
        }
        let searchCondition = '';
        const queryParams = [websiteId, startDate, endDate];
        if (search) {
            searchCondition = `AND ${selectColumn} LIKE ?`;
            queryParams.push(`%${search}%`);
        }
        const joinClause = isSessionColumn
            ? 'INNER JOIN session ON session.session_id = website_event.session_id AND session.website_id = website_event.website_id'
            : '';
        const query = `
      SELECT ${selectColumn} as value, COUNT(*) as count
      FROM website_event
      ${joinClause}
      WHERE website_event.website_id = ?
        AND website_event.created_at BETWEEN ? AND ?
        ${searchCondition}
        ${excludeDomain}
      GROUP BY value
      ORDER BY count DESC
      LIMIT 10
    `;
        const results = await this.dataSource.query(query, queryParams);
        return results.map((r) => ({
            value: r.value,
            count: Number(r.count),
        }));
    }
    async getSessionDataValueList(websiteId, dataKey, startDate, endDate, search) {
        const keyInDb = dataKey === 'userName' ? 'userName' : 'tenantName';
        let searchCondition = '';
        const queryParams = [websiteId, keyInDb, startDate, endDate];
        if (search) {
            searchCondition = 'AND sd.string_value LIKE ?';
            queryParams.push(`%${search}%`);
        }
        const query = `
      SELECT sd.string_value as value, COUNT(DISTINCT sd.session_id) as count
      FROM session_data sd
      INNER JOIN session s ON s.session_id = sd.session_id AND s.website_id = sd.website_id
      INNER JOIN website_event e ON e.session_id = s.session_id AND e.website_id = s.website_id
      WHERE sd.website_id = ? AND sd.data_key = ?
        AND e.created_at BETWEEN ? AND ?
        ${searchCondition}
      GROUP BY sd.string_value
      ORDER BY count DESC
      LIMIT 10
    `;
        const results = await this.dataSource.query(query, queryParams);
        return results.map((r) => ({
            value: r.value,
            count: Number(r.count),
        }));
    }
    async getWebsiteSessions(websiteId, startDate, endDate, page = 1, pageSize = 20, search, userName, tenantName, filters = {}) {
        const queryBuilder = this.websiteEventRepository
            .createQueryBuilder('event')
            .select([
            'session.id as id',
            'session.websiteId as websiteId',
            'event.hostname as hostname',
            'session.browser as browser',
            'session.os as os',
            'session.device as device',
            'session.screen as screen',
            'session.language as language',
            'session.country as country',
            'session.region as region',
            'session.city as city',
            'MIN(event.createdAt) as firstAt',
            'MAX(event.createdAt) as lastAt',
            'COUNT(DISTINCT event.visitId) as visits',
            'SUM(CASE WHEN event.eventType = 1 THEN 1 ELSE 0 END) as views',
            'MAX(event.createdAt) as createdAt',
            'MAX(CASE WHEN sd.dataKey = "userName" THEN sd.stringValue END) as userName',
            'MAX(CASE WHEN sd.dataKey = "tenantName" THEN sd.stringValue END) as tenantName',
        ])
            .innerJoin('session', 'session', 'session.id = event.sessionId AND session.websiteId = event.websiteId')
            .leftJoin('session_data', 'sd', 'sd.sessionId = session.id AND sd.websiteId = session.websiteId AND sd.dataKey IN ("userName", "tenantName")')
            .where('event.websiteId = :websiteId', { websiteId })
            .andWhere('event.createdAt BETWEEN :startDate AND :endDate', {
            startDate,
            endDate,
        })
            .groupBy('session.id')
            .addGroupBy('session.websiteId')
            .addGroupBy('event.hostname')
            .addGroupBy('session.browser')
            .addGroupBy('session.os')
            .addGroupBy('session.device')
            .addGroupBy('session.screen')
            .addGroupBy('session.language')
            .addGroupBy('session.country')
            .addGroupBy('session.region')
            .addGroupBy('session.city');
        const normalizedFilters = this.normalizeFilters(filters);
        this.applyFiltersToQueryBuilder(queryBuilder, normalizedFilters, {
            eventAlias: 'event',
            sessionAlias: 'session',
        });
        if (search) {
            queryBuilder.having('(session.distinctId LIKE :search OR session.city LIKE :search OR session.browser LIKE :search OR session.os LIKE :search OR session.device LIKE :search OR MAX(CASE WHEN sd.dataKey = "userName" THEN sd.stringValue END) LIKE :search OR MAX(CASE WHEN sd.dataKey = "tenantName" THEN sd.stringValue END) LIKE :search)', { search: `%${search}%` });
        }
        if (userName) {
            queryBuilder.andHaving('MAX(CASE WHEN sd.dataKey = "userName" THEN sd.stringValue END) = :userName', { userName });
        }
        if (tenantName) {
            queryBuilder.andHaving('MAX(CASE WHEN sd.dataKey = "tenantName" THEN sd.stringValue END) = :tenantName', { tenantName });
        }
        queryBuilder.orderBy('MAX(event.createdAt)', 'DESC');
        const skip = (page - 1) * pageSize;
        queryBuilder.skip(skip).take(pageSize);
        const [data, count] = await Promise.all([
            queryBuilder.getRawMany(),
            queryBuilder.getCount(),
        ]);
        return {
            data,
            count,
            page,
            pageSize,
        };
    }
    async getWebsiteSession(websiteId, sessionId) {
        const sessionCheck = await this.sessionRepository.findOne({
            where: {
                id: sessionId,
                websiteId: websiteId,
            },
            select: ['id'],
        });
        if (!sessionCheck) {
            throw new common_1.NotFoundException('Session not found or access denied');
        }
        const result = await this.websiteEventRepository
            .createQueryBuilder('event')
            .select([
            'session.id as id',
            'session.distinctId as distinctId',
            'session.websiteId as websiteId',
            'session.browser as browser',
            'session.os as os',
            'session.device as device',
            'session.screen as screen',
            'session.language as language',
            'session.country as country',
            'session.region as region',
            'session.city as city',
            'MIN(event.createdAt) as firstAt',
            'MAX(event.createdAt) as lastAt',
            'COUNT(DISTINCT event.visitId) as visits',
            'SUM(CASE WHEN event.eventType = 1 THEN 1 ELSE 0 END) as views',
            'SUM(CASE WHEN event.eventType = 2 THEN 1 ELSE 0 END) as events',
            'TIMESTAMPDIFF(SECOND, MIN(event.createdAt), MAX(event.createdAt)) as totaltime',
            'MAX(CASE WHEN sd.dataKey = "userName" THEN sd.stringValue END) as userName',
            'MAX(CASE WHEN sd.dataKey = "tenantName" THEN sd.stringValue END) as tenantName',
        ])
            .innerJoin('session', 'session', 'session.id = event.sessionId AND session.websiteId = event.websiteId')
            .leftJoin('session_data', 'sd', 'sd.sessionId = session.id AND sd.websiteId = session.websiteId AND sd.dataKey IN ("userName", "tenantName")')
            .where('event.websiteId = :websiteId', { websiteId })
            .andWhere('event.sessionId = :sessionId', { sessionId })
            .groupBy('session.id')
            .addGroupBy('session.distinctId')
            .addGroupBy('session.websiteId')
            .addGroupBy('session.browser')
            .addGroupBy('session.os')
            .addGroupBy('session.device')
            .addGroupBy('session.screen')
            .addGroupBy('session.language')
            .addGroupBy('session.country')
            .addGroupBy('session.region')
            .addGroupBy('session.city')
            .getRawOne();
        return result || null;
    }
    async getWebsiteEvents(websiteId, startDate, endDate, page = 1, pageSize = 20, search, eventType, filters = {}) {
        const queryBuilder = this.websiteEventRepository
            .createQueryBuilder('event')
            .select([
            'event.event_id as id',
            'event.website_id as websiteId',
            'event.session_id as sessionId',
            'event.created_at as createdAt',
            'event.hostname as hostname',
            'event.url_path as urlPath',
            'event.url_query as urlQuery',
            'event.referrer_path as referrerPath',
            'event.referrer_query as referrerQuery',
            'event.referrer_domain as referrerDomain',
            'session.country as country',
            'session.city as city',
            'session.device as device',
            'session.os as os',
            'session.browser as browser',
            'event.page_title as pageTitle',
            'event.event_type as eventType',
            'event.event_name as eventName',
        ])
            .leftJoin('session', 'session', 'session.session_id = event.session_id AND session.website_id = event.website_id')
            .where('event.website_id = :websiteId', { websiteId })
            .andWhere('event.created_at BETWEEN :startDate AND :endDate', {
            startDate,
            endDate,
        });
        if (eventType !== undefined) {
            queryBuilder.andWhere('event.event_type = :eventType', {
                eventType: Number(eventType),
            });
        }
        if (search) {
            if (eventType !== undefined) {
                if (eventType === EventTypes_1.EVENT_TYPE.CUSTOM_EVENT) {
                    queryBuilder.andWhere('event.event_name LIKE :search', {
                        search: `%${search}%`,
                    });
                }
                else if (eventType === EventTypes_1.EVENT_TYPE.PAGE_VIEW) {
                    queryBuilder.andWhere('event.url_path LIKE :search', {
                        search: `%${search}%`,
                    });
                }
            }
            else {
                queryBuilder.andWhere('((event.event_name LIKE :search AND event.event_type = :eventType) OR (event.url_path LIKE :search AND event.event_type = :pageViewType))', {
                    search: `%${search}%`,
                    eventType: EventTypes_1.EVENT_TYPE.CUSTOM_EVENT,
                    pageViewType: EventTypes_1.EVENT_TYPE.PAGE_VIEW,
                });
            }
        }
        const normalizedFilters = this.normalizeFilters(filters);
        this.applyFiltersToQueryBuilder(queryBuilder, normalizedFilters, {
            eventAlias: 'event',
            sessionAlias: 'session',
        });
        queryBuilder.orderBy('event.created_at', 'DESC');
        const skip = (page - 1) * pageSize;
        queryBuilder.skip(skip).take(pageSize);
        const [data, count] = await Promise.all([
            queryBuilder.getRawMany(),
            queryBuilder.getCount(),
        ]);
        const eventIds = data.map((e) => e.id);
        if (eventIds.length > 0) {
            const eventsWithData = await this.eventDataRepository
                .createQueryBuilder('eventData')
                .select('DISTINCT eventData.website_event_id', 'eventId')
                .where('eventData.website_id = :websiteId', { websiteId })
                .andWhere('eventData.website_event_id IN (:...eventIds)', { eventIds })
                .getRawMany();
            const hasDataSet = new Set(eventsWithData.map((e) => e.eventId));
            data.forEach((event) => {
                event.hasData = hasDataSet.has(event.id);
            });
        }
        return {
            data,
            count,
            page,
            pageSize,
        };
    }
    async getPageviewMetrics(websiteId, type, startDate, endDate, limit = 500, offset = 0, filters = {}) {
        const normalizedFilters = this.normalizeFilters(filters);
        const needJoinSession = this.hasSessionFilters(normalizedFilters);
        const { conditionSql: filterConditions, params: filterParams } = this.buildSqlFilterConditions(normalizedFilters, {
            eventAlias: 'website_event',
            sessionAlias: 'session',
        });
        const joinSessionClause = needJoinSession
            ? ' LEFT JOIN session ON session.session_id = website_event.session_id AND session.website_id = website_event.website_id'
            : '';
        const columnMap = {
            path: 'urlPath',
            entry: 'urlPath',
            exit: 'urlPath',
            referrer: 'referrerDomain',
            domain: 'referrerDomain',
            hostname: 'hostname',
            title: 'pageTitle',
            query: 'urlQuery',
        };
        const column = columnMap[type] || type;
        const dbColumnMap = {
            urlPath: 'url_path',
            referrerDomain: 'referrer_domain',
            pageTitle: 'page_title',
            urlQuery: 'url_query',
            hostname: 'hostname',
        };
        const dbColumn = dbColumnMap[column] || column;
        let excludeDomain = '';
        if (column === 'referrerDomain') {
            excludeDomain =
                "AND website_event.referrer_domain != website_event.hostname AND website_event.referrer_domain != ''";
        }
        if (type === 'entry' || type === 'exit') {
            const order = type === 'entry' ? 'ASC' : 'DESC';
            const orderClause = order === 'ASC' ? 'MIN(created_at)' : 'MAX(created_at)';
            const query = `
        SELECT x.url_path as x,
          COUNT(DISTINCT website_event.session_id) as y
        FROM website_event${joinSessionClause}
        JOIN (
          SELECT e1.visit_id, e1.url_path
          FROM website_event e1
          INNER JOIN (
            SELECT visit_id, ${orderClause} as target_time
            FROM website_event
            WHERE website_id = ?
              AND created_at BETWEEN ? AND ?
              AND event_type != ?
            GROUP BY visit_id
          ) e2 ON e1.visit_id = e2.visit_id AND e1.created_at = e2.target_time
          WHERE e1.website_id = ?
            AND e1.created_at BETWEEN ? AND ?
            AND e1.event_type != ?
        ) x
        ON x.visit_id = website_event.visit_id
        WHERE website_event.website_id = ?
          AND website_event.created_at BETWEEN ? AND ?
          AND website_event.event_type != ?
          ${filterConditions}
          ${excludeDomain}
        GROUP BY x.url_path
        ORDER BY y DESC
        LIMIT ? OFFSET ?
      `;
            const queryParams = [
                websiteId,
                startDate,
                endDate,
                EventTypes_1.EVENT_TYPE.CUSTOM_EVENT,
                websiteId,
                startDate,
                endDate,
                EventTypes_1.EVENT_TYPE.CUSTOM_EVENT,
                websiteId,
                startDate,
                endDate,
                EventTypes_1.EVENT_TYPE.CUSTOM_EVENT,
                ...filterParams,
            ];
            const results = await this.dataSource.query(query, [
                ...queryParams,
                limit,
                offset,
            ]);
            return results.map((r) => ({ x: r.x, y: Number(r.y) }));
        }
        const queryBuilder = this.websiteEventRepository
            .createQueryBuilder('event')
            .select(`event.${dbColumn}`, 'x')
            .addSelect('COUNT(DISTINCT event.session_id)', 'y')
            .where('event.website_id = :websiteId', { websiteId })
            .andWhere('event.created_at BETWEEN :startDate AND :endDate', {
            startDate,
            endDate,
        })
            .andWhere('event.event_type != :eventType', {
            eventType: EventTypes_1.EVENT_TYPE.CUSTOM_EVENT,
        });
        if (excludeDomain) {
            queryBuilder
                .andWhere('event.referrer_domain != event.hostname')
                .andWhere("event.referrer_domain != ''");
        }
        if (needJoinSession) {
            queryBuilder.innerJoin('session', 'session', 'session.session_id = event.session_id AND session.website_id = event.website_id');
        }
        this.applyFiltersToQueryBuilder(queryBuilder, normalizedFilters, {
            eventAlias: 'event',
            sessionAlias: 'session',
        });
        const results = await queryBuilder
            .groupBy('x')
            .orderBy('y', 'DESC')
            .limit(limit)
            .offset(offset)
            .getRawMany();
        return results.map((r) => ({ x: r.x, y: Number(r.y) }));
    }
    async getSessionMetrics(websiteId, type, startDate, endDate, limit = 500, offset = 0, filters = {}) {
        const normalizedFilters = this.normalizeFilters(filters);
        const columnMap = {
            browser: 'browser',
            os: 'os',
            device: 'device',
            screen: 'screen',
            language: 'language',
            country: 'country',
            region: 'region',
            city: 'city',
        };
        let column = columnMap[type] || type;
        if (type === 'language') {
            column = 'LOWER(LEFT(session.language, 2))';
        }
        else {
            column = `session.${column}`;
        }
        const queryBuilder = this.websiteEventRepository
            .createQueryBuilder('event')
            .select(column, 'x')
            .addSelect('COUNT(DISTINCT event.session_id)', 'y')
            .innerJoin('session', 'session', 'session.session_id = event.session_id AND session.website_id = event.website_id')
            .where('event.website_id = :websiteId', { websiteId })
            .andWhere('event.created_at BETWEEN :startDate AND :endDate', {
            startDate,
            endDate,
        })
            .andWhere('event.event_type != :eventType', {
            eventType: EventTypes_1.EVENT_TYPE.CUSTOM_EVENT,
        });
        this.applyFiltersToQueryBuilder(queryBuilder, normalizedFilters, {
            eventAlias: 'event',
            sessionAlias: 'session',
        });
        if (type === 'city' || type === 'region') {
            queryBuilder
                .addSelect('session.country', 'country')
                .groupBy('session.country');
        }
        const results = await queryBuilder
            .groupBy('x')
            .orderBy('y', 'DESC')
            .limit(limit)
            .offset(offset)
            .getRawMany();
        return results.map((r) => ({
            x: r.x,
            y: Number(r.y),
            ...(r.country && { country: r.country }),
        }));
    }
    async getEventMetrics(websiteId, type, startDate, endDate, limit = 500, offset = 0, filters = {}) {
        const normalizedFilters = this.normalizeFilters(filters);
        const needJoinSession = this.hasSessionFilters(normalizedFilters);
        const columnMap = {
            event: 'event_name',
            tag: 'tag',
        };
        const column = columnMap[type] || type;
        const queryBuilder = this.websiteEventRepository
            .createQueryBuilder('event')
            .select(`event.${column}`, 'x')
            .addSelect('COUNT(*)', 'y')
            .where('event.website_id = :websiteId', { websiteId })
            .andWhere('event.created_at BETWEEN :startDate AND :endDate', {
            startDate,
            endDate,
        })
            .andWhere('event.event_type = :eventType', {
            eventType: EventTypes_1.EVENT_TYPE.CUSTOM_EVENT,
        });
        if (needJoinSession) {
            queryBuilder.innerJoin('session', 'session', 'session.session_id = event.session_id AND session.website_id = event.website_id');
        }
        this.applyFiltersToQueryBuilder(queryBuilder, normalizedFilters, {
            eventAlias: 'event',
            sessionAlias: 'session',
        });
        const results = await queryBuilder
            .groupBy('x')
            .orderBy('y', 'DESC')
            .limit(limit)
            .offset(offset)
            .getRawMany();
        return results.map((r) => ({ x: r.x, y: Number(r.y) }));
    }
    async getWebsiteSessionStats(websiteId, startDate, endDate, filters = {}) {
        const normalizedFilters = this.normalizeFilters(filters);
        const queryBuilder = this.websiteEventRepository
            .createQueryBuilder('event')
            .select('COUNT(*)', 'pageviews')
            .addSelect('COUNT(DISTINCT event.session_id)', 'visitors')
            .addSelect('COUNT(DISTINCT event.visit_id)', 'visits')
            .addSelect('COUNT(DISTINCT session.country)', 'countries')
            .addSelect('SUM(CASE WHEN event.event_type = 2 THEN 1 ELSE 0 END)', 'events')
            .innerJoin('session', 'session', 'session.session_id = event.session_id AND session.website_id = event.website_id')
            .where('event.website_id = :websiteId', { websiteId })
            .andWhere('event.created_at BETWEEN :startDate AND :endDate', {
            startDate,
            endDate,
        });
        this.applyFiltersToQueryBuilder(queryBuilder, normalizedFilters, {
            eventAlias: 'event',
            sessionAlias: 'session',
        });
        const result = await queryBuilder.getRawOne();
        return {
            pageviews: Number(result.pageviews) || 0,
            visitors: Number(result.visitors) || 0,
            visits: Number(result.visits) || 0,
            countries: Number(result.countries) || 0,
            events: Number(result.events) || 0,
        };
    }
    async getWeeklyTraffic(websiteId, startDate, endDate, filters = {}) {
        try {
            const normalizedFilters = this.normalizeFilters(filters);
            const needJoinSession = this.hasSessionFilters(normalizedFilters);
            const { conditionSql: filterConditions, params: filterParams } = this.buildSqlFilterConditions(normalizedFilters, {
                eventAlias: 'website_event',
                sessionAlias: 'session',
            });
            const joinSessionClause = needJoinSession
                ? ' LEFT JOIN session ON session.session_id = website_event.session_id AND session.website_id = website_event.website_id'
                : '';
            const results = await this.dataSource.query(`
        SELECT
          DATE_FORMAT(website_event.created_at, '%w') as dayOfWeek,
          DATE_FORMAT(website_event.created_at, '%H') as hour,
          COUNT(DISTINCT website_event.session_id) as value
        FROM website_event${joinSessionClause}
        WHERE website_event.website_id = ?
          AND website_event.event_type != ?
          AND website_event.created_at BETWEEN ? AND ?
          ${filterConditions}
        GROUP BY DATE_FORMAT(website_event.created_at, '%w'), DATE_FORMAT(website_event.created_at, '%H')
        ORDER BY DATE_FORMAT(website_event.created_at, '%w') ASC, DATE_FORMAT(website_event.created_at, '%H') ASC
        `, [
                websiteId,
                EventTypes_1.EVENT_TYPE.CUSTOM_EVENT,
                startDate,
                endDate,
                ...filterParams,
            ]);
            const days = [];
            for (let i = 0; i < 7; i++) {
                days.push([]);
                for (let j = 0; j < 24; j++) {
                    const match = results.find((r) => Number(r.dayOfWeek) === i && Number(r.hour) === j);
                    days[i].push(match ? Number(match.value) : 0);
                }
            }
            return days;
        }
        catch (error) {
            const days = [];
            for (let i = 0; i < 7; i++) {
                days.push([]);
                for (let j = 0; j < 24; j++) {
                    days[i].push(0);
                }
            }
            return days;
        }
    }
    async getSessionActivity(websiteId, sessionId, startDate, endDate) {
        const sessionCheck = await this.sessionRepository.findOne({
            where: {
                id: sessionId,
                websiteId: websiteId,
            },
            select: ['id'],
        });
        if (!sessionCheck) {
            throw new common_1.NotFoundException('Session not found or access denied');
        }
        const events = await this.websiteEventRepository
            .createQueryBuilder('event')
            .select([
            'event.created_at as createdAt',
            'event.url_path as urlPath',
            'event.url_query as urlQuery',
            'event.referrer_domain as referrerDomain',
            'event.page_title as pageTitle',
            'event.event_id as eventId',
            'event.event_type as eventType',
            'event.event_name as eventName',
            'event.visit_id as visitId',
            'event.duration as duration',
        ])
            .where('event.website_id = :websiteId', { websiteId })
            .andWhere('event.session_id = :sessionId', { sessionId })
            .andWhere('event.created_at BETWEEN :startDate AND :endDate', {
            startDate,
            endDate,
        })
            .orderBy('event.created_at', 'DESC')
            .limit(500)
            .getRawMany();
        const eventIds = events.map((e) => e.eventId);
        if (eventIds.length > 0) {
            const eventsWithData = await this.eventDataRepository
                .createQueryBuilder('eventData')
                .select('DISTINCT eventData.website_event_id', 'eventId')
                .where('eventData.website_id = :websiteId', { websiteId })
                .andWhere('eventData.website_event_id IN (:...eventIds)', { eventIds })
                .andWhere('eventData.created_at BETWEEN :startDate AND :endDate', {
                startDate,
                endDate,
            })
                .getRawMany();
            const hasDataSet = new Set(eventsWithData.map((e) => e.eventId));
            events.forEach((event) => {
                event.hasData = hasDataSet.has(event.eventId);
            });
        }
        return events;
    }
    async getSessionData(websiteId, sessionId) {
        const sessionCheck = await this.sessionRepository.findOne({
            where: {
                id: sessionId,
                websiteId: websiteId,
            },
            select: ['id'],
        });
        if (!sessionCheck) {
            throw new common_1.NotFoundException('Session not found or access denied');
        }
        const data = await this.sessionDataRepository
            .createQueryBuilder('sessionData')
            .select([
            'sessionData.websiteId as websiteId',
            'sessionData.sessionId as sessionId',
            'sessionData.dataKey as dataKey',
            'sessionData.dataType as dataType',
            'sessionData.stringValue as stringValue',
            'sessionData.numberValue as numberValue',
            'sessionData.dateValue as dateValue',
            'sessionData.createdAt as createdAt',
        ])
            .where('sessionData.websiteId = :websiteId', { websiteId })
            .andWhere('sessionData.sessionId = :sessionId', { sessionId })
            .orderBy('sessionData.dataKey', 'ASC')
            .getRawMany();
        return data;
    }
    async getEventDataEvents(websiteId, startDate, endDate, eventName) {
        const queryBuilder = this.eventDataRepository
            .createQueryBuilder('eventData')
            .leftJoin('website_event', 'event', 'event.event_id = eventData.website_event_id')
            .select('DISTINCT event.event_name', 'eventName')
            .addSelect('COUNT(*)', 'count')
            .where('eventData.website_id = :websiteId', { websiteId })
            .andWhere('eventData.created_at BETWEEN :startDate AND :endDate', {
            startDate,
            endDate,
        });
        if (eventName) {
            queryBuilder.andWhere('event.event_name = :eventName', { eventName });
        }
        const results = await queryBuilder
            .groupBy('event.event_name')
            .orderBy('count', 'DESC')
            .getRawMany();
        return results.map((r) => ({
            eventName: r.eventName,
            count: Number(r.count),
        }));
    }
    async getEventData(websiteId, eventId) {
        const eventCheck = await this.websiteEventRepository.findOne({
            where: {
                id: eventId,
                websiteId: websiteId,
            },
            select: ['id'],
        });
        if (!eventCheck) {
            throw new common_1.NotFoundException('Event not found or access denied');
        }
        const data = await this.eventDataRepository
            .createQueryBuilder('eventData')
            .leftJoin('website_event', 'event', 'event.event_id = eventData.website_event_id')
            .select([
            'eventData.website_id as websiteId',
            'eventData.website_event_id as websiteEventId',
            'event.event_name as eventName',
            'eventData.data_key as dataKey',
            'eventData.data_type as dataType',
            'eventData.string_value as stringValue',
            'eventData.number_value as numberValue',
            'eventData.date_value as dateValue',
            'eventData.created_at as createdAt',
        ])
            .where('eventData.website_id = :websiteId', { websiteId })
            .andWhere('eventData.website_event_id = :eventId', { eventId })
            .orderBy('eventData.data_key', 'ASC')
            .getRawMany();
        return data;
    }
    async getEventDataStats(websiteId, startDate, endDate) {
        const result = await this.eventDataRepository
            .createQueryBuilder('eventData')
            .select('COUNT(DISTINCT eventData.website_event_id)', 'events')
            .addSelect('COUNT(DISTINCT eventData.data_key)', 'properties')
            .addSelect('COUNT(*)', 'values')
            .where('eventData.website_id = :websiteId', { websiteId })
            .andWhere('eventData.created_at BETWEEN :startDate AND :endDate', {
            startDate,
            endDate,
        })
            .getRawOne();
        return {
            events: Number(result.events) || 0,
            properties: Number(result.properties) || 0,
            values: Number(result.values) || 0,
        };
    }
    async getEventDataProperties(websiteId, startDate, endDate) {
        const results = await this.eventDataRepository
            .createQueryBuilder('eventData')
            .leftJoin('website_event', 'event', 'event.event_id = eventData.website_event_id AND event.website_id = eventData.website_id')
            .select('event.event_name', 'eventName')
            .addSelect('eventData.data_key', 'propertyName')
            .addSelect('COUNT(*)', 'total')
            .where('eventData.website_id = :websiteId', { websiteId })
            .andWhere('eventData.created_at BETWEEN :startDate AND :endDate', {
            startDate,
            endDate,
        })
            .andWhere('(event.created_at IS NULL OR event.created_at BETWEEN :startDate AND :endDate)', {
            startDate,
            endDate,
        })
            .groupBy('event.event_name')
            .addGroupBy('eventData.data_key')
            .orderBy('total', 'DESC')
            .limit(500)
            .getRawMany();
        return results.map((r) => ({
            eventName: r.eventName || '',
            propertyName: r.propertyName,
            total: Number(r.total) || 0,
        }));
    }
    async getEventDataValues(websiteId, propertyName, startDate, endDate, eventName) {
        const queryBuilder = this.eventDataRepository
            .createQueryBuilder('eventData')
            .leftJoin('website_event', 'event', 'event.event_id = eventData.website_event_id')
            .select('eventData.string_value', 'value')
            .addSelect('COUNT(*)', 'count')
            .where('eventData.website_id = :websiteId', { websiteId })
            .andWhere('eventData.data_key = :propertyName', { propertyName })
            .andWhere('eventData.created_at BETWEEN :startDate AND :endDate', {
            startDate,
            endDate,
        });
        if (eventName) {
            queryBuilder.andWhere('event.event_name = :eventName', { eventName });
        }
        const results = await queryBuilder
            .groupBy('eventData.string_value')
            .orderBy('count', 'DESC')
            .limit(100)
            .getRawMany();
        return results.map((r) => ({
            value: r.value,
            total: Number(r.count) || 0,
        }));
    }
    async getEventStats(websiteId, startDate, endDate, unit = 'day', filters = {}) {
        let dateFormat = '';
        switch (unit) {
            case 'minute':
                dateFormat = "DATE_FORMAT(event.created_at, '%Y-%m-%d %H:%i:00')";
                break;
            case 'hour':
                dateFormat = "DATE_FORMAT(event.created_at, '%Y-%m-%d %H:00:00')";
                break;
            case 'day':
                dateFormat = "DATE_FORMAT(event.created_at, '%Y-%m-%d')";
                break;
            case 'month':
                dateFormat = "DATE_FORMAT(event.created_at, '%Y-%m')";
                break;
            default:
                dateFormat = "DATE_FORMAT(event.created_at, '%Y-%m-%d')";
        }
        const normalizedFilters = this.normalizeFilters(filters);
        const needJoinSession = this.hasSessionFilters(normalizedFilters);
        const queryBuilder = this.websiteEventRepository
            .createQueryBuilder('event')
            .select('event.event_name', 'x')
            .addSelect(dateFormat, 't')
            .addSelect('COUNT(*)', 'y')
            .where('event.website_id = :websiteId', { websiteId })
            .andWhere('event.created_at BETWEEN :startDate AND :endDate', {
            startDate,
            endDate,
        })
            .andWhere('event.event_type = :eventType', {
            eventType: EventTypes_1.EVENT_TYPE.CUSTOM_EVENT,
        })
            .andWhere('event.event_name IS NOT NULL')
            .groupBy('x')
            .addGroupBy('t')
            .orderBy('t', 'ASC');
        if (needJoinSession) {
            queryBuilder.innerJoin('session', 'session', 'session.session_id = event.session_id AND session.website_id = event.website_id');
        }
        this.applyFiltersToQueryBuilder(queryBuilder, normalizedFilters, {
            eventAlias: 'event',
            sessionAlias: 'session',
        });
        const results = await queryBuilder.getRawMany();
        return results.map((r) => ({ x: r.x, t: r.t, y: Number(r.y) }));
    }
    async getEventDataFields(websiteId, startDate, endDate) {
        const results = await this.eventDataRepository
            .createQueryBuilder('eventData')
            .select('eventData.data_key', 'field')
            .addSelect('eventData.data_type', 'dataType')
            .addSelect('COUNT(*)', 'count')
            .where('eventData.website_id = :websiteId', { websiteId })
            .andWhere('eventData.created_at BETWEEN :startDate AND :endDate', {
            startDate,
            endDate,
        })
            .groupBy('eventData.data_key')
            .addGroupBy('eventData.data_type')
            .orderBy('count', 'DESC')
            .getRawMany();
        return results.map((r) => ({
            field: r.field,
            dataType: Number(r.dataType),
            count: Number(r.count),
        }));
    }
    async getSessionDataProperties(websiteId) {
        const results = await this.sessionDataRepository
            .createQueryBuilder('sessionData')
            .select('sessionData.dataKey', 'property')
            .addSelect('COUNT(DISTINCT sessionData.sessionId)', 'count')
            .where('sessionData.websiteId = :websiteId', { websiteId })
            .groupBy('sessionData.dataKey')
            .orderBy('count', 'DESC')
            .getRawMany();
        return results.map((r) => ({
            property: r.property,
            count: Number(r.count),
        }));
    }
    async getSessionDataValues(websiteId, propertyName) {
        const results = await this.sessionDataRepository
            .createQueryBuilder('sessionData')
            .select('sessionData.stringValue', 'value')
            .addSelect('COUNT(*)', 'count')
            .where('sessionData.websiteId = :websiteId', { websiteId })
            .andWhere('sessionData.dataKey = :propertyName', { propertyName })
            .groupBy('sessionData.stringValue')
            .orderBy('count', 'DESC')
            .limit(10)
            .getRawMany();
        return results.map((r) => ({
            value: r.value,
            count: Number(r.count),
        }));
    }
    async getChannelMetrics(websiteId, startDate, endDate, filters = {}) {
        const SOCIAL_DOMAINS = [
            'bsky.app',
            'facebook.com',
            'fb.com',
            'ig.com',
            'instagram.com',
            'linkedin.',
            'news.ycombinator.com',
            'pinterest.',
            'reddit.',
            'snapchat.',
            't.co',
            'threads.net',
            'tiktok.',
            'twitter.com',
            'x.com',
        ];
        const SEARCH_DOMAINS = [
            'baidu.com',
            'bing.com',
            'chatgpt.com',
            'duckduckgo.com',
            'ecosia.org',
            'google.',
            'msn.com',
            'perplexity.ai',
            'search.brave.com',
            'yandex.',
        ];
        const SHOPPING_DOMAINS = [
            'alibaba.com',
            'aliexpress.com',
            'amazon.',
            'bestbuy.com',
            'ebay.com',
            'etsy.com',
            'newegg.com',
            'target.com',
            'walmart.com',
        ];
        const EMAIL_DOMAINS = [
            'gmail.',
            'hotmail.',
            'mail.yahoo.',
            'outlook.',
            'proton.me',
            'protonmail.',
        ];
        const VIDEO_DOMAINS = ['twitch.', 'youtube.'];
        const PAID_AD_PARAMS = [
            'ad_id=',
            'aid=',
            'dclid=',
            'epik=',
            'fbclid=',
            'gclid=',
            'li_fat_id=',
            'msclkid=',
            'ob_click_id=',
            'pc_id=',
            'rdt_cid=',
            'scid=',
            'ttclid=',
            'twclid=',
            'utm_medium=cpc',
            'utm_medium=paid',
            'utm_medium=paid_social',
            'utm_source=google',
        ];
        const normalizedFilters = this.normalizeFilters(filters);
        const { conditionSql: baseConditions, params: baseParams } = this.buildSqlFilterConditions(normalizedFilters, {
            eventAlias: 'website_event',
            sessionAlias: 'session',
        });
        let filterConditions = baseConditions;
        const filterParams = [...baseParams];
        const userNameFilter = filters.user_name ?? filters.userName;
        if (userNameFilter) {
            const { operator, value } = this.parseFilterValue(userNameFilter);
            if (value !== undefined && value !== null && value !== '') {
                const column = "SELECT sd.string_value FROM session_data sd WHERE sd.session_id = website_event.session_id AND sd.website_id = website_event.website_id AND sd.data_key = 'userName' LIMIT 1";
                if (operator === 'c') {
                    filterConditions += ` AND (${column}) LIKE ?`;
                    filterParams.push(`%${value}%`);
                }
                else if (operator === 'dnc') {
                    filterConditions += ` AND (${column}) NOT LIKE ?`;
                    filterParams.push(`%${value}%`);
                }
                else if (operator === 'neq') {
                    filterConditions += ` AND (${column}) != ?`;
                    filterParams.push(value);
                }
                else {
                    filterConditions += ` AND (${column}) = ?`;
                    filterParams.push(value);
                }
            }
        }
        const tenantNameFilter = filters.tenant_name ?? filters.tenantName;
        if (tenantNameFilter) {
            const { operator, value } = this.parseFilterValue(tenantNameFilter);
            if (value !== undefined && value !== null && value !== '') {
                const column = "SELECT sd.string_value FROM session_data sd WHERE sd.session_id = website_event.session_id AND sd.website_id = website_event.website_id AND sd.data_key = 'tenantName' LIMIT 1";
                if (operator === 'c') {
                    filterConditions += ` AND (${column}) LIKE ?`;
                    filterParams.push(`%${value}%`);
                }
                else if (operator === 'dnc') {
                    filterConditions += ` AND (${column}) NOT LIKE ?`;
                    filterParams.push(`%${value}%`);
                }
                else if (operator === 'neq') {
                    filterConditions += ` AND (${column}) != ?`;
                    filterParams.push(value);
                }
                else {
                    filterConditions += ` AND (${column}) = ?`;
                    filterParams.push(value);
                }
            }
        }
        const needJoinSession = this.hasSessionFilters(normalizedFilters);
        const joinSessionClause = needJoinSession
            ? ' LEFT JOIN session ON session.session_id = website_event.session_id AND session.website_id = website_event.website_id'
            : '';
        const buildLikeClause = (column, values) => {
            return values
                .map((val) => `${column} LIKE '%${val.replace(/'/g, "''")}%'`)
                .join(' OR ');
        };
        const joinClause = joinSessionClause ? joinSessionClause : '';
        const query = `SELECT x, SUM(y) as y
    FROM (
      SELECT 
        CASE
          WHEN (COALESCE(referrer_domain, '') = '' AND COALESCE(url_query, '') = '') THEN 'direct'
          WHEN ${buildLikeClause("COALESCE(url_query, '')", PAID_AD_PARAMS)} THEN 'paidAds'
          WHEN ${buildLikeClause("COALESCE(utm_medium, '')", ['referral', 'app', 'link'])} THEN 'referral'
          WHEN COALESCE(utm_medium, '') LIKE '%affiliate%' THEN 'affiliate'
          WHEN COALESCE(utm_medium, '') LIKE '%sms%' OR COALESCE(utm_source, '') LIKE '%sms%' THEN 'sms'
          WHEN ${buildLikeClause("COALESCE(referrer_domain, '')", SEARCH_DOMAINS)} OR COALESCE(utm_medium, '') LIKE '%organic%' THEN CONCAT(prefix, 'Search')
          WHEN ${buildLikeClause("COALESCE(referrer_domain, '')", SOCIAL_DOMAINS)} THEN CONCAT(prefix, 'Social')
          WHEN ${buildLikeClause("COALESCE(referrer_domain, '')", EMAIL_DOMAINS)} OR COALESCE(utm_medium, '') LIKE '%mail%' THEN 'email'
          WHEN ${buildLikeClause("COALESCE(referrer_domain, '')", SHOPPING_DOMAINS)} OR COALESCE(utm_medium, '') LIKE '%shop%' THEN CONCAT(prefix, 'Shopping')
          WHEN ${buildLikeClause("COALESCE(referrer_domain, '')", VIDEO_DOMAINS)} OR COALESCE(utm_medium, '') LIKE '%video%' THEN CONCAT(prefix, 'Video')
          ELSE '' 
        END AS x,
        COUNT(DISTINCT session_id) as y
      FROM (
        SELECT 
          CASE 
            WHEN COALESCE(website_event.utm_medium, '') LIKE 'p%' OR
                 COALESCE(website_event.utm_medium, '') LIKE '%ppc%' OR
                 COALESCE(website_event.utm_medium, '') LIKE '%retargeting%' OR
                 COALESCE(website_event.utm_medium, '') LIKE '%paid%' 
            THEN 'paid' 
            ELSE 'organic' 
          END as prefix,
          website_event.referrer_domain,
          website_event.url_query,
          website_event.utm_medium,
          website_event.utm_source,
          website_event.session_id
        FROM website_event${joinClause}
        WHERE website_event.website_id = ?
          AND website_event.event_type != ?
          AND website_event.created_at BETWEEN ? AND ?
          ${filterConditions}
      ) AS prefix
      GROUP BY x
      ORDER BY y DESC
    ) AS channels
    WHERE x != ''
    GROUP BY x
    ORDER BY y DESC`;
        const queryParams = [
            websiteId,
            EventTypes_1.EVENT_TYPE.CUSTOM_EVENT,
            startDate,
            endDate,
            ...filterParams,
        ];
        const results = await this.dataSource.query(query, queryParams);
        return results.map((r) => ({ x: r.x, y: Number(r.y) }));
    }
    async getChannelExpandedMetrics(websiteId, startDate, endDate, limit = 500, offset = 0) {
        const SOCIAL_DOMAINS = [
            'bsky.app',
            'facebook.com',
            'fb.com',
            'ig.com',
            'instagram.com',
            'linkedin.',
            'news.ycombinator.com',
            'pinterest.',
            'reddit.',
            'snapchat.',
            't.co',
            'threads.net',
            'tiktok.',
            'twitter.com',
            'x.com',
        ];
        const SEARCH_DOMAINS = [
            'baidu.com',
            'bing.com',
            'chatgpt.com',
            'duckduckgo.com',
            'ecosia.org',
            'google.',
            'msn.com',
            'perplexity.ai',
            'search.brave.com',
            'yandex.',
        ];
        const SHOPPING_DOMAINS = [
            'alibaba.com',
            'aliexpress.com',
            'amazon.',
            'bestbuy.com',
            'ebay.com',
            'etsy.com',
            'newegg.com',
            'target.com',
            'walmart.com',
        ];
        const EMAIL_DOMAINS = [
            'gmail.',
            'hotmail.',
            'mail.yahoo.',
            'outlook.',
            'proton.me',
            'protonmail.',
        ];
        const VIDEO_DOMAINS = ['twitch.', 'youtube.'];
        const PAID_AD_PARAMS = [
            'ad_id=',
            'aid=',
            'dclid=',
            'epik=',
            'fbclid=',
            'gclid=',
            'li_fat_id=',
            'msclkid=',
            'ob_click_id=',
            'pc_id=',
            'rdt_cid=',
            'scid=',
            'ttclid=',
            'twclid=',
            'utm_medium=cpc',
            'utm_medium=paid',
            'utm_medium=paid_social',
            'utm_source=google',
        ];
        const buildLikeClause = (column, values) => {
            return values
                .map((val) => `${column} LIKE '%${val.replace(/'/g, "''")}%'`)
                .join(' OR ');
        };
        const query = `
      SELECT
        name,
        SUM(c) as pageviews,
        COUNT(DISTINCT session_id) as visitors,
        COUNT(DISTINCT visit_id) as visits,
        SUM(CASE WHEN c = 1 THEN 1 ELSE 0 END) as bounces,
        SUM(TIMESTAMPDIFF(SECOND, min_time, max_time)) as totaltime
      FROM (
        SELECT 
          CASE
            WHEN (COALESCE(referrer_domain, '') = '' AND COALESCE(url_query, '') = '') THEN 'direct'
            WHEN ${buildLikeClause("COALESCE(url_query, '')", PAID_AD_PARAMS)} THEN 'paidAds'
            WHEN ${buildLikeClause("COALESCE(utm_medium, '')", ['referral', 'app', 'link'])} THEN 'referral'
            WHEN COALESCE(utm_medium, '') LIKE '%affiliate%' THEN 'affiliate'
            WHEN COALESCE(utm_medium, '') LIKE '%sms%' OR COALESCE(utm_source, '') LIKE '%sms%' THEN 'sms'
            WHEN ${buildLikeClause("COALESCE(referrer_domain, '')", SEARCH_DOMAINS)} OR COALESCE(utm_medium, '') LIKE '%organic%' THEN CONCAT(prefix, 'Search')
            WHEN ${buildLikeClause("COALESCE(referrer_domain, '')", SOCIAL_DOMAINS)} THEN CONCAT(prefix, 'Social')
            WHEN ${buildLikeClause("COALESCE(referrer_domain, '')", EMAIL_DOMAINS)} OR COALESCE(utm_medium, '') LIKE '%mail%' THEN 'email'
            WHEN ${buildLikeClause("COALESCE(referrer_domain, '')", SHOPPING_DOMAINS)} OR COALESCE(utm_medium, '') LIKE '%shop%' THEN CONCAT(prefix, 'Shopping')
            WHEN ${buildLikeClause("COALESCE(referrer_domain, '')", VIDEO_DOMAINS)} OR COALESCE(utm_medium, '') LIKE '%video%' THEN CONCAT(prefix, 'Video')
            ELSE ''
          END AS name,
          session_id,
          visit_id,
          c,
          min_time,
          max_time
        FROM (
          SELECT 
            CASE 
              WHEN website_event.utm_medium LIKE 'p%' OR
                   website_event.utm_medium LIKE '%ppc%' OR
                   website_event.utm_medium LIKE '%retargeting%' OR
                   website_event.utm_medium LIKE '%paid%' 
              THEN 'paid' 
              ELSE 'organic' 
            END as prefix,
            website_event.referrer_domain,
            website_event.url_query,
            website_event.utm_medium,
            website_event.utm_source,
            website_event.session_id,
            website_event.visit_id,
            COUNT(*) as c,
            MIN(website_event.created_at) as min_time,
            MAX(website_event.created_at) as max_time
          FROM website_event
          WHERE website_event.website_id = ?
            AND website_event.event_type != ?
            AND website_event.created_at BETWEEN ? AND ?
          GROUP BY prefix, 
            website_event.referrer_domain,
            website_event.url_query,
            website_event.utm_medium,
            website_event.utm_source,
            website_event.session_id,
            website_event.visit_id
        ) AS prefix
      ) AS channels
      WHERE name != ''
      GROUP BY name
      ORDER BY visitors DESC, visits DESC
      LIMIT ? OFFSET ?
    `;
        const results = await this.dataSource.query(query, [
            websiteId,
            EventTypes_1.EVENT_TYPE.CUSTOM_EVENT,
            startDate,
            endDate,
            limit,
            offset,
        ]);
        return results.map((r) => ({
            name: r.name,
            pageviews: Number(r.pageviews) || 0,
            visitors: Number(r.visitors) || 0,
            visits: Number(r.visits) || 0,
            bounces: Number(r.bounces) || 0,
            totaltime: Number(r.totaltime) || 0,
        }));
    }
    async getExpandedMetrics(websiteId, type, startDate, endDate, unit = 'day', limit = 500, offset = 0, filters = {}) {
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
        if (SESSION_COLUMNS.includes(type)) {
            return this.getSessionExpandedMetrics(websiteId, type, startDate, endDate, limit, offset, filters);
        }
        if (EVENT_COLUMNS.includes(type)) {
            if (type === 'event') {
                return this.getEventExpandedMetrics(websiteId, type, startDate, endDate, limit, offset, filters);
            }
            else {
                return this.getPageviewExpandedMetrics(websiteId, type, startDate, endDate, limit, offset, filters);
            }
        }
        if (type === 'channel') {
            return this.getChannelExpandedMetrics(websiteId, startDate, endDate, limit, offset);
        }
        throw new common_1.ForbiddenException('Invalid metric type');
    }
    async getSessionExpandedMetrics(websiteId, type, startDate, endDate, limit = 500, offset = 0, filters = {}) {
        const normalizedFilters = this.normalizeFilters(filters);
        const { conditionSql: filterConditions, params: filterParams } = this.buildSqlFilterConditions(normalizedFilters, {
            eventAlias: 'website_event',
            sessionAlias: 'session',
        });
        const columnMap = {
            browser: 'browser',
            os: 'os',
            device: 'device',
            screen: 'screen',
            language: 'language',
            country: 'country',
            region: 'region',
            city: 'city',
        };
        let column = columnMap[type] || type;
        const includeCountry = type === 'city' || type === 'region';
        if (type === 'language') {
            column = 'LOWER(LEFT(session.language, 2))';
        }
        else {
            column = `session.${column}`;
        }
        const countrySelect = includeCountry ? ', session.country as country' : '';
        const countryGroupByInner = includeCountry ? ', session.country' : '';
        const countryGroupByOuter = includeCountry ? ', country' : '';
        const selectColumn = type === 'language' ? column : `session.${columnMap[type]}`;
        const query = `
      SELECT
        name,
        ${includeCountry ? 'country,' : ''}
        SUM(t.c) as pageviews,
        COUNT(DISTINCT t.session_id) as visitors,
        COUNT(DISTINCT t.visit_id) as visits,
        SUM(CASE WHEN t.c = 1 THEN 1 ELSE 0 END) as bounces,
        SUM(TIMESTAMPDIFF(SECOND, t.min_time, t.max_time)) as totaltime
      FROM (
        SELECT
          ${selectColumn} as name,
          ${includeCountry ? 'session.country,' : ''}
          website_event.session_id,
          website_event.visit_id,
          COUNT(*) as c,
          MIN(website_event.created_at) as min_time,
          MAX(website_event.created_at) as max_time
        FROM website_event
        INNER JOIN session ON session.session_id = website_event.session_id 
          AND session.website_id = website_event.website_id
        WHERE website_event.website_id = ?
          AND website_event.created_at BETWEEN ? AND ?
          AND website_event.event_type != ?
          ${filterConditions}
        GROUP BY ${selectColumn}, website_event.session_id, website_event.visit_id
        ${countryGroupByInner}
      ) as t
      WHERE name IS NOT NULL AND name != ''
      GROUP BY name
      ${countryGroupByOuter}
      ORDER BY visitors DESC, visits DESC
      LIMIT ? OFFSET ?
    `;
        const results = await this.dataSource.query(query, [
            websiteId,
            startDate,
            endDate,
            EventTypes_1.EVENT_TYPE.CUSTOM_EVENT,
            ...filterParams,
            limit,
            offset,
        ]);
        return results.map((r) => ({
            name: r.name,
            pageviews: Number(r.pageviews) || 0,
            visitors: Number(r.visitors) || 0,
            visits: Number(r.visits) || 0,
            bounces: Number(r.bounces) || 0,
            totaltime: Number(r.totaltime) || 0,
            ...(r.country && { country: r.country }),
        }));
    }
    async getPageviewExpandedMetrics(websiteId, type, startDate, endDate, limit = 500, offset = 0, filters = {}) {
        const normalizedFilters = this.normalizeFilters(filters);
        const needJoinSession = this.hasSessionFilters(normalizedFilters);
        const { conditionSql: filterConditions, params: filterParams } = this.buildSqlFilterConditions(normalizedFilters, {
            eventAlias: 'website_event',
            sessionAlias: 'session',
        });
        const joinSessionClause = needJoinSession
            ? ' LEFT JOIN session ON session.session_id = website_event.session_id AND session.website_id = website_event.website_id'
            : '';
        const columnMap = {
            path: 'url_path',
            entry: 'url_path',
            exit: 'url_path',
            referrer: 'referrer_domain',
            domain: 'referrer_domain',
            hostname: 'hostname',
            title: 'page_title',
            query: 'url_query',
            tag: 'tag',
        };
        let column = columnMap[type] || type;
        let excludeDomain = '';
        let entryExitQuery = '';
        if (type === 'referrer' || type === 'domain') {
            excludeDomain =
                "AND website_event.referrer_domain != website_event.hostname AND website_event.referrer_domain != ''";
        }
        if (type === 'entry' || type === 'exit') {
            const aggregate = type === 'entry' ? 'MIN' : 'MAX';
            entryExitQuery = `
        INNER JOIN (
          SELECT visit_id, ${aggregate}(created_at) as target_created_at
          FROM website_event
          WHERE website_id = ?
            AND created_at BETWEEN ? AND ?
            AND event_type != ?
          GROUP BY visit_id
        ) x ON x.visit_id = website_event.visit_id 
          AND x.target_created_at = website_event.created_at
      `;
        }
        const query = `
      SELECT
        name,
        SUM(t.c) as pageviews,
        COUNT(DISTINCT t.session_id) as visitors,
        COUNT(DISTINCT t.visit_id) as visits,
        SUM(CASE WHEN t.c = 1 THEN 1 ELSE 0 END) as bounces,
        SUM(TIMESTAMPDIFF(SECOND, t.min_time, t.max_time)) as totaltime
      FROM (
        SELECT
          ${column} as name,
          website_event.session_id,
          website_event.visit_id,
          COUNT(*) as c,
          MIN(website_event.created_at) as min_time,
          MAX(website_event.created_at) as max_time
        FROM website_event${joinSessionClause}
        ${entryExitQuery}
        WHERE website_event.website_id = ?
          AND website_event.created_at BETWEEN ? AND ?
          AND website_event.event_type != ?
          ${filterConditions}
          ${excludeDomain}
        GROUP BY ${column}, website_event.session_id, website_event.visit_id
      ) as t
      WHERE name IS NOT NULL AND name != ''
      GROUP BY name
      ORDER BY visitors DESC, visits DESC
      LIMIT ? OFFSET ?
    `;
        const queryParams = type === 'entry' || type === 'exit'
            ? [
                websiteId,
                startDate,
                endDate,
                EventTypes_1.EVENT_TYPE.CUSTOM_EVENT,
                websiteId,
                startDate,
                endDate,
                EventTypes_1.EVENT_TYPE.CUSTOM_EVENT,
                ...filterParams,
                limit,
                offset,
            ]
            : [
                websiteId,
                startDate,
                endDate,
                EventTypes_1.EVENT_TYPE.CUSTOM_EVENT,
                ...filterParams,
                limit,
                offset,
            ];
        const results = await this.dataSource.query(query, queryParams);
        return results.map((r) => ({
            name: r.name,
            pageviews: Number(r.pageviews) || 0,
            visitors: Number(r.visitors) || 0,
            visits: Number(r.visits) || 0,
            bounces: Number(r.bounces) || 0,
            totaltime: Number(r.totaltime) || 0,
        }));
    }
    async getEventExpandedMetrics(websiteId, type, startDate, endDate, limit = 500, offset = 0, filters = {}) {
        const normalizedFilters = this.normalizeFilters(filters);
        const needJoinSession = this.hasSessionFilters(normalizedFilters);
        const { conditionSql: filterConditions, params: filterParams } = this.buildSqlFilterConditions(normalizedFilters, {
            eventAlias: 'website_event',
            sessionAlias: 'session',
        });
        const joinSessionClause = needJoinSession
            ? ' LEFT JOIN session ON session.session_id = website_event.session_id AND session.website_id = website_event.website_id'
            : '';
        const query = `
      SELECT
        name,
        SUM(t.c) as pageviews,
        COUNT(DISTINCT t.session_id) as visitors,
        COUNT(DISTINCT t.visit_id) as visits,
        SUM(CASE WHEN t.c = 1 THEN 1 ELSE 0 END) as bounces,
        SUM(TIMESTAMPDIFF(SECOND, t.min_time, t.max_time)) as totaltime
      FROM (
        SELECT
          website_event.event_name as name,
          website_event.session_id,
          website_event.visit_id,
          COUNT(*) as c,
          MIN(website_event.created_at) as min_time,
          MAX(website_event.created_at) as max_time
        FROM website_event
        ${joinSessionClause}
        WHERE website_event.website_id = ?
          AND website_event.created_at BETWEEN ? AND ?
          AND website_event.event_type = ?
          ${filterConditions}
        GROUP BY website_event.event_name, website_event.session_id, website_event.visit_id
      ) as t
      WHERE name IS NOT NULL AND name != ''
      GROUP BY name
      ORDER BY visitors DESC, visits DESC
      LIMIT ? OFFSET ?
    `;
        const results = await this.dataSource.query(query, [
            websiteId,
            startDate,
            endDate,
            EventTypes_1.EVENT_TYPE.CUSTOM_EVENT,
            ...filterParams,
            limit,
            offset,
        ]);
        return results.map((r) => ({
            name: r.name,
            pageviews: Number(r.pageviews) || 0,
            visitors: Number(r.visitors) || 0,
            visits: Number(r.visits) || 0,
            bounces: Number(r.bounces) || 0,
            totaltime: Number(r.totaltime) || 0,
        }));
    }
};
exports.WebsitesAnalyticsService = WebsitesAnalyticsService;
exports.WebsitesAnalyticsService = WebsitesAnalyticsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(website_event_entity_1.WebsiteEvent)),
    __param(1, (0, typeorm_1.InjectRepository)(session_entity_1.Session)),
    __param(2, (0, typeorm_1.InjectRepository)(event_data_entity_1.EventData)),
    __param(3, (0, typeorm_1.InjectRepository)(session_data_entity_1.SessionData)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.DataSource])
], WebsitesAnalyticsService);
//# sourceMappingURL=websites-analytics.service.js.map