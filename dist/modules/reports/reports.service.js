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
exports.ReportsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const report_entity_1 = require("../../entities/report.entity");
const website_event_entity_1 = require("../../entities/website-event.entity");
const session_entity_1 = require("../../entities/session.entity");
const segment_entity_1 = require("../../entities/segment.entity");
const uuid_util_1 = require("../../common/utils/uuid.util");
const EventTypes_1 = require("../../constant/EventTypes");
let ReportsService = class ReportsService {
    constructor(reportRepository, websiteEventRepository, sessionRepository, segmentRepository, dataSource) {
        this.reportRepository = reportRepository;
        this.websiteEventRepository = websiteEventRepository;
        this.sessionRepository = sessionRepository;
        this.segmentRepository = segmentRepository;
        this.dataSource = dataSource;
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
    async resolveFilters(websiteId, filters = {}) {
        const segmentIds = [filters?.segment, filters?.cohort].filter(Boolean);
        if (!segmentIds.length) {
            return filters || {};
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
        return { ...mergedFilters, ...(filters || {}) };
    }
    async findAll(websiteId, type, page = 1, pageSize = 20, search) {
        const queryBuilder = this.reportRepository.createQueryBuilder('report');
        queryBuilder.where('report.website_id = :websiteId', { websiteId });
        if (type) {
            queryBuilder.andWhere('report.type = :type', { type });
        }
        if (search) {
            queryBuilder.andWhere('report.name LIKE :search', {
                search: `%${search}%`,
            });
        }
        const skip = (page - 1) * pageSize;
        queryBuilder.skip(skip).take(pageSize);
        queryBuilder.orderBy('report.created_at', 'DESC');
        const [data, count] = await queryBuilder.getManyAndCount();
        return {
            data,
            count,
            page,
            pageSize,
        };
    }
    async findOne(reportId) {
        const report = await this.reportRepository.findOne({
            where: { id: reportId },
        });
        if (!report) {
            throw new common_1.NotFoundException('Report not found');
        }
        return report;
    }
    async create(createReportDto, userId) {
        const report = this.reportRepository.create({
            id: createReportDto.id || (0, uuid_util_1.uuid)(),
            userId,
            websiteId: createReportDto.websiteId,
            type: createReportDto.type,
            name: createReportDto.name,
            description: createReportDto.description || '',
            parameters: createReportDto.parameters,
        });
        return this.reportRepository.save(report);
    }
    async update(reportId, updateReportDto) {
        const report = await this.findOne(reportId);
        Object.assign(report, updateReportDto);
        return this.reportRepository.save(report);
    }
    async remove(reportId) {
        const report = await this.findOne(reportId);
        return this.reportRepository.remove(report);
    }
    async getBreakdown(websiteId, parameters, filters = {}) {
        const { startDate, endDate, fields } = parameters;
        const resolvedFilters = await this.resolveFilters(websiteId, filters);
        const FILTER_COLUMNS = {
            path: 'website_event.url_path',
            entry: 'website_event.url_path',
            exit: 'website_event.url_path',
            referrer: 'website_event.referrer_domain',
            domain: 'website_event.referrer_domain',
            hostname: 'website_event.hostname',
            title: 'website_event.page_title',
            query: 'website_event.url_query',
            os: 'session.os',
            browser: 'session.browser',
            device: 'session.device',
            country: 'session.country',
            region: 'session.region',
            city: 'session.city',
            language: 'session.language',
            event: 'website_event.event_name',
            tag: 'website_event.tag',
        };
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
        const needJoinSession = fields.some((name) => SESSION_COLUMNS.includes(name));
        const parseFields = (fields) => {
            return fields
                .map((name) => {
                const column = FILTER_COLUMNS[name] || `website_event.${name}`;
                return `${column} as \`${name}\``;
            })
                .join(', ');
        };
        const parseFieldsByName = (fields) => {
            return fields.map((name) => `\`${name}\``).join(', ');
        };
        let filterConditions = '';
        const filterParams = [];
        if (resolvedFilters.path) {
            let pathValue = resolvedFilters.path;
            let pathOperator = 'LIKE';
            if (typeof pathValue === 'string' && pathValue.startsWith('eq.')) {
                pathValue = pathValue.substring(3);
                pathOperator = '=';
            }
            else {
                pathValue = `%${pathValue}%`;
            }
            filterConditions += ` AND website_event.url_path ${pathOperator} ?`;
            filterParams.push(pathValue);
        }
        if (resolvedFilters.referrer) {
            filterConditions += ' AND website_event.referrer_domain LIKE ?';
            filterParams.push(`%${resolvedFilters.referrer}%`);
        }
        if (resolvedFilters.title) {
            filterConditions += ' AND website_event.page_title LIKE ?';
            filterParams.push(`%${resolvedFilters.title}%`);
        }
        if (resolvedFilters.country && needJoinSession) {
            filterConditions += ' AND session.country = ?';
            filterParams.push(resolvedFilters.country);
        }
        if (resolvedFilters.browser && needJoinSession) {
            filterConditions += ' AND session.browser = ?';
            filterParams.push(resolvedFilters.browser);
        }
        if (resolvedFilters.os && needJoinSession) {
            filterConditions += ' AND session.os = ?';
            filterParams.push(resolvedFilters.os);
        }
        if (resolvedFilters.device && needJoinSession) {
            filterConditions += ' AND session.device = ?';
            filterParams.push(resolvedFilters.device);
        }
        if (resolvedFilters.user_name) {
            filterConditions +=
                " AND (SELECT sd.string_value FROM session_data sd WHERE sd.session_id = website_event.session_id AND sd.website_id = website_event.website_id AND sd.data_key = 'userName' LIMIT 1) = ?";
            filterParams.push(resolvedFilters.user_name);
        }
        if (resolvedFilters.tenant_name) {
            filterConditions +=
                " AND (SELECT sd.string_value FROM session_data sd WHERE sd.session_id = website_event.session_id AND sd.website_id = website_event.website_id AND sd.data_key = 'tenantName' LIMIT 1) = ?";
            filterParams.push(resolvedFilters.tenant_name);
        }
        const joinSessionClause = needJoinSession
            ? 'LEFT JOIN session ON session.session_id = website_event.session_id AND session.website_id = website_event.website_id'
            : '';
        const subQuerySQL = `
      SELECT
        ${parseFields(fields)},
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
      GROUP BY ${parseFieldsByName(fields)}, website_event.session_id, website_event.visit_id
    `;
        const mainQuerySQL = `
      SELECT
        SUM(t.c) as views,
        COUNT(DISTINCT t.session_id) as visitors,
        COUNT(DISTINCT t.visit_id) as visits,
        SUM(CASE WHEN t.c = 1 THEN 1 ELSE 0 END) as bounces,
        SUM(TIMESTAMPDIFF(SECOND, t.min_time, t.max_time)) as totaltime,
        ${parseFieldsByName(fields)}
      FROM (${subQuerySQL}) as t
      GROUP BY ${parseFieldsByName(fields)}
      ORDER BY views DESC, visitors DESC
      LIMIT 500
    `;
        const queryParams = [
            websiteId,
            startDate,
            endDate,
            EventTypes_1.EVENT_TYPE.PAGE_VIEW,
            ...filterParams,
        ];
        const results = await this.dataSource.query(mainQuerySQL, queryParams);
        return results.map((r) => {
            const result = {
                views: Number(r.views) || 0,
                visitors: Number(r.visitors) || 0,
                visits: Number(r.visits) || 0,
                bounces: Number(r.bounces) || 0,
                totaltime: Number(r.totaltime) || 0,
            };
            fields.forEach((field) => {
                result[field] = r[field] || null;
            });
            return result;
        });
    }
    async getJourney(websiteId, parameters, filters = {}) {
        const { startDate, endDate, steps, startStep, endStep } = parameters;
        const resolvedFilters = await this.resolveFilters(websiteId, filters);
        let filterConditions = '';
        const filterParams = [];
        if (resolvedFilters.path) {
            let pathValue = resolvedFilters.path;
            let pathOperator = 'LIKE';
            if (pathValue.startsWith('eq.')) {
                pathValue = pathValue.substring(3);
                pathOperator = '=';
            }
            else {
                pathValue = `%${pathValue}%`;
            }
            filterConditions += ` AND e1.url_path ${pathOperator} ?`;
            filterParams.push(pathValue);
        }
        if (resolvedFilters.referrer) {
            filterConditions += ' AND e1.referrer_domain LIKE ?';
            filterParams.push(`%${resolvedFilters.referrer}%`);
        }
        if (resolvedFilters.title) {
            filterConditions += ' AND e1.page_title LIKE ?';
            filterParams.push(`%${resolvedFilters.title}%`);
        }
        if (resolvedFilters.country) {
            filterConditions += ' AND session.country = ?';
            filterParams.push(resolvedFilters.country);
        }
        if (resolvedFilters.browser) {
            filterConditions += ' AND session.browser = ?';
            filterParams.push(resolvedFilters.browser);
        }
        if (resolvedFilters.os) {
            filterConditions += ' AND session.os = ?';
            filterParams.push(resolvedFilters.os);
        }
        if (resolvedFilters.device) {
            filterConditions += ' AND session.device = ?';
            filterParams.push(resolvedFilters.device);
        }
        if (resolvedFilters.user_name) {
            filterConditions +=
                " AND (SELECT sd.string_value FROM session_data sd WHERE sd.session_id = e1.session_id AND sd.website_id = e1.website_id AND sd.data_key = 'userName' LIMIT 1) = ?";
            filterParams.push(resolvedFilters.user_name);
        }
        if (resolvedFilters.tenant_name) {
            filterConditions +=
                " AND (SELECT sd.string_value FROM session_data sd WHERE sd.session_id = e1.session_id AND sd.website_id = e1.website_id AND sd.data_key = 'tenantName' LIMIT 1) = ?";
            filterParams.push(resolvedFilters.tenant_name);
        }
        const needJoinSession = resolvedFilters.country ||
            resolvedFilters.browser ||
            resolvedFilters.os ||
            resolvedFilters.device;
        const joinSessionClause = needJoinSession
            ? 'LEFT JOIN session ON session.session_id = e1.session_id AND session.website_id = e1.website_id'
            : '';
        const selectFields = [];
        const maxFields = [];
        const groupByFields = [];
        for (let i = 1; i <= steps; i++) {
            selectFields.push(`s.e${i}`);
            maxFields.push(`MAX(CASE WHEN event_number = ${i} THEN event ELSE NULL END) AS e${i}`);
            groupByFields.push(`s.e${i}`);
        }
        let whereConditions = '';
        const whereParams = [];
        if (startStep) {
            whereConditions += ' AND e1 = ?';
            whereParams.push(startStep);
        }
        if (endStep) {
            const endConditions = [];
            for (let i = 1; i < steps; i++) {
                const startQuery = i === 1 ? 'AND (' : 'OR ';
                endConditions.push(`${startQuery}(e${i} = ? AND e${i + 1} IS NULL)`);
                whereParams.push(endStep);
            }
            endConditions.push(`OR (e${steps} = ?))`);
            whereParams.push(endStep);
            whereConditions += ' ' + endConditions.join(' ');
        }
        const joinClause = joinSessionClause ? ` ${joinSessionClause}` : '';
        const eventNumberSubquery = `
      SELECT 
        e1.visit_id,
        e1.referrer_path,
        COALESCE(NULLIF(e1.event_name, ''), e1.url_path) as event,
        COUNT(DISTINCT e2.created_at) + 1 AS event_number
      FROM website_event e1${joinClause}
      LEFT JOIN website_event e2 
        ON e2.visit_id = e1.visit_id 
        AND e2.created_at < e1.created_at
        AND e2.website_id = e1.website_id
      WHERE e1.website_id = ?
        AND e1.created_at BETWEEN ? AND ?
        ${filterConditions}
      GROUP BY e1.visit_id, e1.created_at, e1.referrer_path, e1.event_name, e1.url_path
    `;
        const query = `
      SELECT ${selectFields.join(', ')},
        COUNT(*) as count
      FROM (
        SELECT visit_id,
          ${maxFields.join(', ')}
        FROM (${eventNumberSubquery}) AS events
        GROUP BY visit_id
      ) s
      WHERE 1 = 1
        ${whereConditions}
      GROUP BY ${groupByFields.join(', ')}
      ORDER BY count DESC
      LIMIT 100
    `;
        const queryParams = [
            websiteId,
            startDate,
            endDate,
            ...filterParams,
            ...whereParams,
        ];
        const results = await this.dataSource.query(query, queryParams);
        const formattedResults = results.map((row) => {
            const items = [];
            for (let i = 1; i <= steps; i++) {
                const value = row[`e${i}`];
                if (value) {
                    items.push(value);
                }
            }
            const uniqueItems = [];
            for (let i = 0; i < items.length; i++) {
                if (i === 0 || items[i] !== items[i - 1]) {
                    uniqueItems.push(items[i]);
                }
            }
            return {
                items: uniqueItems,
                count: Number(row.count) || 0,
            };
        });
        const urlSet = new Set();
        formattedResults.forEach((result) => {
            result.items.forEach((item) => {
                if (item && item.startsWith('/')) {
                    urlSet.add(item);
                }
            });
        });
        if (urlSet.size === 0) {
            return formattedResults.map((result) => ({
                ...result,
                pageTitleItems: result.items.map(() => null),
            }));
        }
        const urls = Array.from(urlSet);
        const placeholders = urls.map(() => '?').join(', ');
        const titleQuery = `
      SELECT t.url_path as urlPath, t.page_title as pageTitle
      FROM website_event t
      INNER JOIN (
        SELECT url_path, MAX(created_at) as max_time
        FROM website_event
        WHERE website_id = ?
          AND created_at BETWEEN ? AND ?
          AND url_path IN (${placeholders})
          AND page_title IS NOT NULL AND page_title != ''
        GROUP BY url_path
      ) m ON m.url_path = t.url_path AND m.max_time = t.created_at
      WHERE t.website_id = ?
    `;
        const titleRows = await this.dataSource.query(titleQuery, [
            websiteId,
            startDate,
            endDate,
            ...urls,
            websiteId,
        ]);
        const titleMap = new Map();
        titleRows.forEach((row) => {
            if (row.urlPath && row.pageTitle && !titleMap.has(row.urlPath)) {
                titleMap.set(row.urlPath, row.pageTitle);
            }
        });
        return formattedResults.map((result) => ({
            ...result,
            pageTitleItems: result.items.map((item) => titleMap.get(item) || null),
        }));
    }
    async getAttribution(websiteId, parameters, filters = {}) {
        return [];
    }
    async getFunnel(websiteId, parameters, filters = {}) {
        const { startDate, endDate, window, steps } = parameters;
        const resolvedFilters = await this.resolveFilters(websiteId, filters);
        if (!steps || steps.length === 0) {
            return [];
        }
        const buildFilterConditions = (tableAlias) => {
            let conditions = '';
            const params = [];
            if (resolvedFilters.path) {
                conditions += ` AND ${tableAlias}.url_path LIKE ?`;
                params.push(`%${resolvedFilters.path}%`);
            }
            if (resolvedFilters.referrer) {
                conditions += ` AND ${tableAlias}.referrer_domain LIKE ?`;
                params.push(`%${resolvedFilters.referrer}%`);
            }
            if (resolvedFilters.title) {
                conditions += ` AND ${tableAlias}.page_title LIKE ?`;
                params.push(`%${resolvedFilters.title}%`);
            }
            if (resolvedFilters.country) {
                conditions += ' AND session.country = ?';
                params.push(resolvedFilters.country);
            }
            if (resolvedFilters.browser) {
                conditions += ' AND session.browser = ?';
                params.push(resolvedFilters.browser);
            }
            if (resolvedFilters.os) {
                conditions += ' AND session.os = ?';
                params.push(resolvedFilters.os);
            }
            if (resolvedFilters.device) {
                conditions += ' AND session.device = ?';
                params.push(resolvedFilters.device);
            }
            if (resolvedFilters.user_name) {
                conditions +=
                    ` AND (SELECT sd.string_value FROM session_data sd WHERE sd.session_id = ${tableAlias}.session_id AND sd.website_id = ${tableAlias}.website_id AND sd.data_key = 'userName' LIMIT 1) = ?`;
                params.push(resolvedFilters.user_name);
            }
            if (resolvedFilters.tenant_name) {
                conditions +=
                    ` AND (SELECT sd.string_value FROM session_data sd WHERE sd.session_id = ${tableAlias}.session_id AND sd.website_id = ${tableAlias}.website_id AND sd.data_key = 'tenantName' LIMIT 1) = ?`;
                params.push(resolvedFilters.tenant_name);
            }
            return { conditions, params };
        };
        const needJoinSession = resolvedFilters.country ||
            resolvedFilters.browser ||
            resolvedFilters.os ||
            resolvedFilters.device;
        const joinSessionClause = needJoinSession
            ? 'LEFT JOIN session ON session.session_id = event.session_id AND session.website_id = event.website_id'
            : '';
        const joinSessionClauseE1 = needJoinSession
            ? 'LEFT JOIN session ON session.session_id = e1.session_id AND session.website_id = e1.website_id'
            : '';
        const stepQueries = [];
        const stepParams = [];
        for (let i = 0; i < steps.length; i++) {
            const step = steps[i];
            const levelNumber = i + 1;
            const column = step.type === 'path' ? 'url_path' : 'event_name';
            const eventType = step.type === 'path' ? EventTypes_1.EVENT_TYPE.PAGE_VIEW : EventTypes_1.EVENT_TYPE.CUSTOM_EVENT;
            let operator = '=';
            let stepValue = step.value;
            if (step.value.startsWith('*') || step.value.endsWith('*')) {
                operator = 'LIKE';
                stepValue = step.value.replace(/^\*|\*$/g, '%');
            }
            if (levelNumber === 1) {
                const { conditions: filterConditions, params: filterParams } = buildFilterConditions('event');
                const query = `
          SELECT COUNT(DISTINCT event.session_id) as count
          FROM website_event event
          ${joinSessionClause}
          WHERE event.website_id = ?
            AND event.created_at BETWEEN ? AND ?
            AND event.event_type = ?
            AND event.${column} ${operator} ?
            ${filterConditions}
        `;
                stepQueries.push(query);
                stepParams.push([
                    websiteId,
                    startDate,
                    endDate,
                    eventType,
                    stepValue,
                    ...filterParams,
                ]);
            }
            else {
                const previousStep = steps[i - 1];
                const previousColumn = previousStep.type === 'path' ? 'url_path' : 'event_name';
                const previousEventType = previousStep.type === 'path'
                    ? EventTypes_1.EVENT_TYPE.PAGE_VIEW
                    : EventTypes_1.EVENT_TYPE.CUSTOM_EVENT;
                let previousOperator = '=';
                let previousValue = previousStep.value;
                if (previousStep.value.startsWith('*') ||
                    previousStep.value.endsWith('*')) {
                    previousOperator = 'LIKE';
                    previousValue = previousStep.value.replace(/^\*|\*$/g, '%');
                }
                const { conditions: filterConditionsE1, params: filterParamsE1 } = buildFilterConditions('e1');
                const query = `
          SELECT COUNT(DISTINCT e2.session_id) as count
          FROM (
            SELECT DISTINCT e1.session_id, e1.created_at
            FROM website_event e1
            ${joinSessionClauseE1}
            WHERE e1.website_id = ?
              AND e1.created_at BETWEEN ? AND ?
              AND e1.event_type = ?
              AND e1.${previousColumn} ${previousOperator} ?
              ${filterConditionsE1}
          ) AS previous_step
          INNER JOIN website_event e2
            ON e2.session_id = previous_step.session_id
            AND e2.website_id = ?
            AND e2.created_at >= previous_step.created_at
            AND e2.created_at <= DATE_ADD(previous_step.created_at, INTERVAL ? MINUTE)
            AND e2.created_at BETWEEN ? AND ?
            AND e2.event_type = ?
            AND e2.${column} ${operator} ?
        `;
                stepQueries.push(query);
                stepParams.push([
                    websiteId,
                    startDate,
                    endDate,
                    previousEventType,
                    previousValue,
                    ...filterParamsE1,
                    websiteId,
                    window,
                    startDate,
                    endDate,
                    eventType,
                    stepValue,
                ]);
            }
        }
        const results = [];
        for (let i = 0; i < stepQueries.length; i++) {
            const queryResult = await this.dataSource.query(stepQueries[i], stepParams[i]);
            results.push({
                level: i + 1,
                count: Number(queryResult?.[0]?.count) || 0,
            });
        }
        return steps.map((step, i) => {
            const visitors = results[i]?.count || 0;
            const previous = i > 0 ? results[i - 1]?.count || 0 : visitors;
            const dropped = previous > 0 ? previous - visitors : 0;
            const dropoff = previous > 0 ? 1 - visitors / previous : 0;
            const firstStepCount = results[0]?.count || 0;
            const remaining = firstStepCount > 0 ? visitors / firstStepCount : 0;
            return {
                ...step,
                visitors,
                previous,
                dropped,
                dropoff,
                remaining,
            };
        });
    }
    async getGoal(websiteId, parameters, filters = {}) {
        const { startDate, endDate, type, value } = parameters;
        const resolvedFilters = await this.resolveFilters(websiteId, filters);
        const eventType = type === 'path' ? EventTypes_1.EVENT_TYPE.PAGE_VIEW : EventTypes_1.EVENT_TYPE.CUSTOM_EVENT;
        const column = type === 'path' ? 'url_path' : 'event_name';
        const baseConditions = {
            websiteId,
            startDate,
            endDate,
        };
        let filterConditions = '';
        const filterParams = [];
        if (resolvedFilters.path) {
            filterConditions += ' AND website_event.url_path LIKE ?';
            filterParams.push(`%${resolvedFilters.path}%`);
        }
        if (resolvedFilters.referrer) {
            filterConditions += ' AND website_event.referrer_domain LIKE ?';
            filterParams.push(`%${resolvedFilters.referrer}%`);
        }
        if (resolvedFilters.title) {
            filterConditions += ' AND website_event.page_title LIKE ?';
            filterParams.push(`%${resolvedFilters.title}%`);
        }
        if (resolvedFilters.country) {
            filterConditions += ' AND session.country = ?';
            filterParams.push(resolvedFilters.country);
        }
        if (resolvedFilters.browser) {
            filterConditions += ' AND session.browser = ?';
            filterParams.push(resolvedFilters.browser);
        }
        if (resolvedFilters.os) {
            filterConditions += ' AND session.os = ?';
            filterParams.push(resolvedFilters.os);
        }
        if (resolvedFilters.device) {
            filterConditions += ' AND session.device = ?';
            filterParams.push(resolvedFilters.device);
        }
        if (resolvedFilters.user_name) {
            filterConditions +=
                " AND (SELECT sd.string_value FROM session_data sd WHERE sd.session_id = website_event.session_id AND sd.website_id = website_event.website_id AND sd.data_key = 'userName' LIMIT 1) = ?";
            filterParams.push(resolvedFilters.user_name);
        }
        if (resolvedFilters.tenant_name) {
            filterConditions +=
                " AND (SELECT sd.string_value FROM session_data sd WHERE sd.session_id = website_event.session_id AND sd.website_id = website_event.website_id AND sd.data_key = 'tenantName' LIMIT 1) = ?";
            filterParams.push(resolvedFilters.tenant_name);
        }
        const needJoinSession = resolvedFilters.country ||
            resolvedFilters.browser ||
            resolvedFilters.os ||
            resolvedFilters.device;
        const joinSessionClause = needJoinSession
            ? 'LEFT JOIN session ON session.session_id = website_event.session_id AND session.website_id = website_event.website_id'
            : '';
        const numQuery = `
      SELECT COUNT(DISTINCT website_event.session_id) as num
      FROM website_event
      ${joinSessionClause}
      WHERE website_event.website_id = ?
        AND website_event.created_at BETWEEN ? AND ?
        AND website_event.event_type = ?
        AND website_event.${column} = ?
        ${filterConditions}
    `;
        const totalQuery = `
      SELECT COUNT(DISTINCT website_event.session_id) as total
      FROM website_event
      ${joinSessionClause}
      WHERE website_event.website_id = ?
        AND website_event.created_at BETWEEN ? AND ?
        ${filterConditions}
    `;
        const numParams = [
            websiteId,
            startDate,
            endDate,
            eventType,
            value,
            ...filterParams,
        ];
        const totalParams = [
            websiteId,
            startDate,
            endDate,
            ...filterParams,
        ];
        const numResults = await this.dataSource.query(numQuery, numParams);
        const totalResults = await this.dataSource.query(totalQuery, totalParams);
        const numResult = numResults?.[0] || { num: 0 };
        const totalResult = totalResults?.[0] || { total: 0 };
        const joinSessionClauseForUsers = 'LEFT JOIN session ON session.session_id = website_event.session_id AND session.website_id = website_event.website_id';
        const matchedUsersQuery = `
      SELECT
        session.session_id as sessionId,
        session.session_id as id,
        session.distinct_id as distinctId,
        session.website_id as websiteId,
        website_event.hostname as hostname,
        session.browser as browser,
        session.os as os,
        session.device as device,
        session.screen as screen,
        session.language as language,
        session.country as country,
        session.region as region,
        session.city as city,
        MIN(website_event.created_at) as firstAt,
        MAX(website_event.created_at) as lastAt,
        COUNT(DISTINCT website_event.visit_id) as visits,
        SUM(CASE WHEN website_event.event_type = 1 THEN 1 ELSE 0 END) as views,
        MAX(website_event.created_at) as createdAt
      FROM website_event
      ${joinSessionClauseForUsers}
      WHERE website_event.website_id = ?
        AND website_event.created_at BETWEEN ? AND ?
        AND website_event.event_type = ?
        AND website_event.${column} = ?
        ${filterConditions}
      GROUP BY
        session.session_id,
        session.distinct_id,
        session.website_id,
        website_event.hostname,
        session.browser,
        session.os,
        session.device,
        session.screen,
        session.language,
        session.country,
        session.region,
        session.city
      ORDER BY MAX(website_event.created_at) DESC
      LIMIT 500
    `;
        const matchedUsersParams = [
            websiteId,
            startDate,
            endDate,
            eventType,
            value,
            ...filterParams,
        ];
        const matchedUsers = (await this.dataSource.query(matchedUsersQuery, matchedUsersParams)) || [];
        const totalUsersQuery = `
      SELECT
        session.session_id as sessionId,
        session.session_id as id,
        session.distinct_id as distinctId,
        session.website_id as websiteId,
        website_event.hostname as hostname,
        session.browser as browser,
        session.os as os,
        session.device as device,
        session.screen as screen,
        session.language as language,
        session.country as country,
        session.region as region,
        session.city as city,
        MIN(website_event.created_at) as firstAt,
        MAX(website_event.created_at) as lastAt,
        COUNT(DISTINCT website_event.visit_id) as visits,
        SUM(CASE WHEN website_event.event_type = 1 THEN 1 ELSE 0 END) as views,
        MAX(website_event.created_at) as createdAt
      FROM website_event
      ${joinSessionClauseForUsers}
      WHERE website_event.website_id = ?
        AND website_event.created_at BETWEEN ? AND ?
        ${filterConditions}
      GROUP BY
        session.session_id,
        session.distinct_id,
        session.website_id,
        website_event.hostname,
        session.browser,
        session.os,
        session.device,
        session.screen,
        session.language,
        session.country,
        session.region,
        session.city
      ORDER BY MAX(website_event.created_at) DESC
      LIMIT 500
    `;
        const totalUsersParams = [
            websiteId,
            startDate,
            endDate,
            ...filterParams,
        ];
        const totalUsers = (await this.dataSource.query(totalUsersQuery, totalUsersParams)) || [];
        return {
            num: Number(numResult.num) || 0,
            total: Number(totalResult.total) || 0,
            numUsers: matchedUsers,
            totalUsers: totalUsers,
        };
    }
    async getRevenue(websiteId, parameters, filters = {}) {
        return {
            chart: [],
            total: {
                sum: 0,
                count: 0,
                unique_count: 0,
            },
            country: [],
        };
    }
    async getUtm(websiteId, parameters, filters = {}) {
        const { startDate, endDate } = parameters;
        const resolvedFilters = await this.resolveFilters(websiteId, filters);
        const UTM_PARAMS = [
            'utm_campaign',
            'utm_content',
            'utm_medium',
            'utm_source',
            'utm_term',
        ];
        const result = {};
        let filterConditions = '';
        const filterParams = [];
        if (resolvedFilters.path) {
            filterConditions += ' AND website_event.url_path LIKE ?';
            filterParams.push(`%${resolvedFilters.path}%`);
        }
        if (resolvedFilters.referrer) {
            filterConditions += ' AND website_event.referrer_domain LIKE ?';
            filterParams.push(`%${resolvedFilters.referrer}%`);
        }
        if (resolvedFilters.title) {
            filterConditions += ' AND website_event.page_title LIKE ?';
            filterParams.push(`%${resolvedFilters.title}%`);
        }
        if (resolvedFilters.country) {
            filterConditions += ' AND session.country = ?';
            filterParams.push(resolvedFilters.country);
        }
        if (resolvedFilters.browser) {
            filterConditions += ' AND session.browser = ?';
            filterParams.push(resolvedFilters.browser);
        }
        if (resolvedFilters.os) {
            filterConditions += ' AND session.os = ?';
            filterParams.push(resolvedFilters.os);
        }
        if (resolvedFilters.device) {
            filterConditions += ' AND session.device = ?';
            filterParams.push(resolvedFilters.device);
        }
        if (resolvedFilters.user_name) {
            filterConditions +=
                " AND (SELECT sd.string_value FROM session_data sd WHERE sd.session_id = website_event.session_id AND sd.website_id = website_event.website_id AND sd.data_key = 'userName' LIMIT 1) = ?";
            filterParams.push(resolvedFilters.user_name);
        }
        if (resolvedFilters.tenant_name) {
            filterConditions +=
                " AND (SELECT sd.string_value FROM session_data sd WHERE sd.session_id = website_event.session_id AND sd.website_id = website_event.website_id AND sd.data_key = 'tenantName' LIMIT 1) = ?";
            filterParams.push(resolvedFilters.tenant_name);
        }
        const needJoinSession = resolvedFilters.country ||
            resolvedFilters.browser ||
            resolvedFilters.os ||
            resolvedFilters.device;
        const joinSessionClause = needJoinSession
            ? 'LEFT JOIN session ON session.session_id = website_event.session_id AND session.website_id = website_event.website_id'
            : '';
        for (const param of UTM_PARAMS) {
            const query = `
        SELECT 
          website_event.${param} as utm,
          COUNT(*) as views
        FROM website_event
        ${joinSessionClause}
        WHERE website_event.website_id = ?
          AND website_event.created_at BETWEEN ? AND ?
          AND website_event.event_type = ?
          AND COALESCE(website_event.${param}, '') != ''
          ${filterConditions}
        GROUP BY website_event.${param}
        ORDER BY views DESC
      `;
            const queryParams = [
                websiteId,
                startDate,
                endDate,
                EventTypes_1.EVENT_TYPE.PAGE_VIEW,
                ...filterParams,
            ];
            const results = await this.dataSource.query(query, queryParams);
            result[param] = results.map((r) => ({
                utm: r.utm,
                views: Number(r.views) || 0,
            }));
        }
        return result;
    }
    async getRetention(websiteId, parameters, filters = {}) {
        let { startDate, endDate } = parameters;
        const resolvedFilters = await this.resolveFilters(websiteId, filters);
        if (startDate && typeof startDate === 'string') {
            startDate = new Date(startDate);
        }
        else if (startDate && typeof startDate === 'number') {
            startDate = new Date(startDate);
        }
        if (endDate && typeof endDate === 'string') {
            endDate = new Date(endDate);
        }
        else if (endDate && typeof endDate === 'number') {
            endDate = new Date(endDate);
        }
        if (!startDate ||
            !endDate ||
            isNaN(startDate.getTime()) ||
            isNaN(endDate.getTime())) {
            return [];
        }
        let filterConditions = '';
        const filterParams = [];
        if (resolvedFilters.path) {
            filterConditions += ' AND website_event.url_path LIKE ?';
            filterParams.push(`%${resolvedFilters.path}%`);
        }
        if (resolvedFilters.referrer) {
            filterConditions += ' AND website_event.referrer_domain LIKE ?';
            filterParams.push(`%${resolvedFilters.referrer}%`);
        }
        if (resolvedFilters.title) {
            filterConditions += ' AND website_event.page_title LIKE ?';
            filterParams.push(`%${resolvedFilters.title}%`);
        }
        if (resolvedFilters.country) {
            filterConditions += ' AND session.country = ?';
            filterParams.push(resolvedFilters.country);
        }
        if (resolvedFilters.browser) {
            filterConditions += ' AND session.browser = ?';
            filterParams.push(resolvedFilters.browser);
        }
        if (resolvedFilters.os) {
            filterConditions += ' AND session.os = ?';
            filterParams.push(resolvedFilters.os);
        }
        if (resolvedFilters.device) {
            filterConditions += ' AND session.device = ?';
            filterParams.push(resolvedFilters.device);
        }
        if (resolvedFilters.user_name) {
            filterConditions +=
                " AND (SELECT sd.string_value FROM session_data sd WHERE sd.session_id = website_event.session_id AND sd.website_id = website_event.website_id AND sd.data_key = 'userName' LIMIT 1) = ?";
            filterParams.push(resolvedFilters.user_name);
        }
        if (resolvedFilters.tenant_name) {
            filterConditions +=
                " AND (SELECT sd.string_value FROM session_data sd WHERE sd.session_id = website_event.session_id AND sd.website_id = website_event.website_id AND sd.data_key = 'tenantName' LIMIT 1) = ?";
            filterParams.push(resolvedFilters.tenant_name);
        }
        const needJoinSession = resolvedFilters.country ||
            resolvedFilters.browser ||
            resolvedFilters.os ||
            resolvedFilters.device;
        const joinSessionClause = needJoinSession
            ? 'LEFT JOIN session ON session.session_id = website_event.session_id AND session.website_id = website_event.website_id'
            : '';
        const cohortQuery = `
      SELECT
        cs.cohort_date as date,
        0 as day,
        cs.visitors,
        cs.visitors as returnVisitors,
        100.0 as percentage
      FROM (
        SELECT 
          cohort_date,
          COUNT(DISTINCT session_id) as visitors
        FROM (
          SELECT
            DATE(MIN(website_event.created_at)) as cohort_date,
            website_event.session_id
          FROM website_event
          ${joinSessionClause}
          WHERE website_event.website_id = ?
            AND website_event.created_at BETWEEN ? AND ?
            ${filterConditions}
          GROUP BY website_event.session_id
          HAVING DATE(MIN(website_event.created_at)) BETWEEN ? AND ?
        ) AS cohort_items
        GROUP BY cohort_date
        ORDER BY cohort_date
      ) AS cs
      UNION ALL
      SELECT
        cd.cohort_date as date,
        cd.day_number as day,
        cs.visitors,
        cd.returnVisitors,
        CASE 
          WHEN cs.visitors > 0 THEN ROUND((cd.returnVisitors * 100.0 / cs.visitors), 2)
          ELSE 0
        END as percentage
      FROM (
        SELECT
          ua.cohort_date,
          ua.day_number,
          COUNT(DISTINCT ua.session_id) as returnVisitors
        FROM (
          SELECT DISTINCT
            website_event.session_id,
            DATE(website_event.created_at) as activity_date,
            ci.cohort_date,
            DATEDIFF(DATE(website_event.created_at), ci.cohort_date) as day_number
          FROM website_event
          JOIN (
            SELECT
              DATE(MIN(website_event.created_at)) as cohort_date,
              website_event.session_id
            FROM website_event
            ${joinSessionClause}
            WHERE website_event.website_id = ?
              AND website_event.created_at BETWEEN ? AND ?
              ${filterConditions}
            GROUP BY website_event.session_id
            HAVING DATE(MIN(website_event.created_at)) BETWEEN ? AND ?
          ) AS ci ON website_event.session_id = ci.session_id
          ${needJoinSession ? 'LEFT JOIN session ON session.session_id = website_event.session_id AND session.website_id = website_event.website_id' : ''}
          WHERE website_event.website_id = ?
            AND website_event.created_at BETWEEN ? AND ?
            ${filterConditions}
        ) AS ua
        WHERE ua.day_number >= 0 AND ua.day_number <= 31
        GROUP BY ua.cohort_date, ua.day_number
      ) AS cd
      JOIN (
        SELECT 
          cohort_date,
          COUNT(DISTINCT session_id) as visitors
        FROM (
          SELECT
            DATE(MIN(website_event.created_at)) as cohort_date,
            website_event.session_id
          FROM website_event
          ${joinSessionClause}
          WHERE website_event.website_id = ?
            AND website_event.created_at BETWEEN ? AND ?
            ${filterConditions}
          GROUP BY website_event.session_id
          HAVING DATE(MIN(website_event.created_at)) BETWEEN ? AND ?
        ) AS cohort_items
        GROUP BY cohort_date
        ORDER BY cohort_date
      ) AS cs ON cd.cohort_date = cs.cohort_date
      WHERE cd.day_number > 0
      ORDER BY date, day
    `;
        const queryParams = [
            websiteId,
            startDate,
            endDate,
            ...filterParams,
            startDate,
            endDate,
            websiteId,
            startDate,
            endDate,
            ...filterParams,
            startDate,
            endDate,
            websiteId,
            startDate,
            endDate,
            ...filterParams,
            websiteId,
            startDate,
            endDate,
            ...filterParams,
            startDate,
            endDate,
        ];
        try {
            const result = await this.dataSource.query(cohortQuery, queryParams);
            const formattedResult = result.map((row) => {
                let dateStr = row.date;
                if (dateStr instanceof Date) {
                    dateStr = dateStr.toISOString().split('T')[0];
                }
                else if (typeof dateStr === 'string') {
                    dateStr = dateStr.split('T')[0];
                }
                return {
                    date: dateStr,
                    day: Number(row.day) || 0,
                    visitors: Number(row.visitors) || 0,
                    returnVisitors: Number(row.returnVisitors) || 0,
                    percentage: Number(row.percentage) || 0,
                };
            });
            return formattedResult;
        }
        catch (error) {
            console.error('Error executing retention query:', error);
            console.error('Query:', cohortQuery);
            console.error('Params:', queryParams);
            return [];
        }
    }
};
exports.ReportsService = ReportsService;
exports.ReportsService = ReportsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(report_entity_1.Report)),
    __param(1, (0, typeorm_1.InjectRepository)(website_event_entity_1.WebsiteEvent)),
    __param(2, (0, typeorm_1.InjectRepository)(session_entity_1.Session)),
    __param(3, (0, typeorm_1.InjectRepository)(segment_entity_1.Segment)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.DataSource])
], ReportsService);
//# sourceMappingURL=reports.service.js.map