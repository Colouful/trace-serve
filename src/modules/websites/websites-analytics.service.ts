import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { WebsiteEvent } from '../../entities/website-event.entity';
import { Session } from '../../entities/session.entity';
import { EventData } from '../../entities/event-data.entity';
import { SessionData } from '../../entities/session-data.entity';
import { subMinutes } from '../../common/utils/date-fns.util';
import { EVENT_TYPE } from '../../constant/EventTypes';

@Injectable()
export class WebsitesAnalyticsService {
  constructor(
    @InjectRepository(WebsiteEvent)
    private websiteEventRepository: Repository<WebsiteEvent>,
    @InjectRepository(Session)
    private sessionRepository: Repository<Session>,
    @InjectRepository(EventData)
    private eventDataRepository: Repository<EventData>,
    @InjectRepository(SessionData)
    private sessionDataRepository: Repository<SessionData>,
    private dataSource: DataSource,
  ) {}

  private normalizeFilters(raw: Record<string, any> = {}) {
    const filters: Record<string, any> = {};
    const normalizedRaw = { ...(raw || {}) };

    if (
      normalizedRaw.source !== undefined &&
      normalizedRaw.referrer === undefined
    ) {
      normalizedRaw.referrer = normalizedRaw.source;
    }
    if (
      normalizedRaw.userName !== undefined &&
      normalizedRaw.user_name === undefined
    ) {
      normalizedRaw.user_name = normalizedRaw.userName;
    }
    if (
      normalizedRaw.tenantName !== undefined &&
      normalizedRaw.tenant_name === undefined
    ) {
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

  private parseFilterValue(value: any) {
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

  private hasSessionFilters(filters: Record<string, any>) {
    return ['browser', 'os', 'device', 'country', 'region', 'city'].some(
      (key) =>
        filters[key] !== undefined &&
        filters[key] !== null &&
        filters[key] !== '',
    );
  }

  private applyFiltersToQueryBuilder(
    queryBuilder: any,
    filters: Record<string, any>,
    options: { eventAlias?: string; sessionAlias?: string } = {},
  ) {
    const eventAlias = options.eventAlias || 'event';
    const sessionAlias = options.sessionAlias || 'session';

    const eventColumns: Record<string, string> = {
      path: `${eventAlias}.urlPath`,
      referrer: `${eventAlias}.referrerDomain`,
      title: `${eventAlias}.pageTitle`,
      query: `${eventAlias}.urlQuery`,
      hostname: `${eventAlias}.hostname`,
      tag: `${eventAlias}.tag`,
      event: `${eventAlias}.eventName`,
    };

    const sessionColumns: Record<string, string> = {
      browser: `${sessionAlias}.browser`,
      os: `${sessionAlias}.os`,
      device: `${sessionAlias}.device`,
      country: `${sessionAlias}.country`,
      region: `${sessionAlias}.region`,
      city: `${sessionAlias}.city`,
    };

    let index = 0;

    const addCondition = (column: string, operator: string, rawValue: any) => {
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

  private buildSqlFilterConditions(
    filters: Record<string, any>,
    options: { eventAlias?: string; sessionAlias?: string } = {},
  ) {
    const eventAlias = options.eventAlias || 'website_event';
    const sessionAlias = options.sessionAlias || 'session';

    const eventColumns: Record<string, string> = {
      path: `${eventAlias}.url_path`,
      referrer: `${eventAlias}.referrer_domain`,
      title: `${eventAlias}.page_title`,
      query: `${eventAlias}.url_query`,
      hostname: `${eventAlias}.hostname`,
      tag: `${eventAlias}.tag`,
      event: `${eventAlias}.event_name`,
    };

    const sessionColumns: Record<string, string> = {
      browser: `${sessionAlias}.browser`,
      os: `${sessionAlias}.os`,
      device: `${sessionAlias}.device`,
      country: `${sessionAlias}.country`,
      region: `${sessionAlias}.region`,
      city: `${sessionAlias}.city`,
    };

    const conditions: string[] = [];
    const params: any[] = [];

    const addCondition = (column: string, operator: string, rawValue: any) => {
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

  async getActiveVisitors(websiteId: string) {
    const startDate = subMinutes(new Date(), 5);

    const result = await this.websiteEventRepository
      .createQueryBuilder('event')
      .select('COUNT(DISTINCT event.session_id)', 'visitors')
      .where('event.website_id = :websiteId', { websiteId })
      .andWhere('event.created_at >= :startDate', { startDate })
      .getRawOne();

    return result || { visitors: 0 };
  }

  async getPageviewStats(
    websiteId: string,
    startDate: Date,
    endDate: Date,
    unit: string = 'day',
    filters: Record<string, any> = {},
  ) {
    // 简化的日期格式化函数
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
      queryBuilder.innerJoin(
        'session',
        'session',
        'session.session_id = event.session_id AND session.website_id = event.website_id',
      );
    }

    this.applyFiltersToQueryBuilder(queryBuilder, normalizedFilters, {
      eventAlias: 'event',
      sessionAlias: 'session',
    });

    const results = await queryBuilder.getRawMany();

    return results.map((r: any) => ({ x: r.x, y: Number(r.y) }));
  }

  async getSessionStats(
    websiteId: string,
    startDate: Date,
    endDate: Date,
    unit: string = 'day',
    filters: Record<string, any> = {},
  ) {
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
      queryBuilder.innerJoin(
        'session',
        'session',
        'session.session_id = event.session_id AND session.website_id = event.website_id',
      );
    }

    this.applyFiltersToQueryBuilder(queryBuilder, normalizedFilters, {
      eventAlias: 'event',
      sessionAlias: 'session',
    });

    const results = await queryBuilder.getRawMany();

    return results.map((r: any) => ({ x: r.x, y: Number(r.y) }));
  }

  async getValues(
    websiteId: string,
    column: string,
    startDate: Date,
    endDate: Date,
    search?: string,
  ) {
    // 会话业务字段来自 session_data（userName / tenantName）
    const SESSION_DATA_KEYS = ['userName', 'tenantName'];
    if (SESSION_DATA_KEYS.includes(column)) {
      return this.getSessionDataValueList(
        websiteId,
        column,
        startDate,
        endDate,
        search,
      );
    }

    // SESSION_COLUMNS 是需要从 session 表获取的字段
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

    // 判断字段是否来自 session 表
    const isSessionColumn = SESSION_COLUMNS.includes(column);

    // 浏览路径：按 url_path 聚合；pageTitle 取时间范围内该路径下 created_at 最新一条的 page_title（不用 MAX 字符串排序）
    if (column === 'urlPath') {
      let pathSearchCondition = '';
      // 占位顺序：子查询 BETWEEN → 外层 website_id → 外层 BETWEEN → 可选 search
      const pathParams: any[] = [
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
      return pathResults.map((r: any) => ({
        value: r.value,
        count: Number(r.count),
        pageTitle: r.pageTitle || null,
      }));
    }

    // URL 查询串：按 url_query 聚合；pageTitle 取时间范围内该查询串下 created_at 最新一条的 page_title
    if (column === 'urlQuery') {
      let querySearchCondition = '';
      const queryParams: any[] = [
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
      const urlQueryResults = await this.dataSource.query(
        urlQuerySql,
        queryParams,
      );
      return urlQueryResults.map((r: any) => ({
        value: r.value,
        count: Number(r.count),
        pageTitle: r.pageTitle || null,
      }));
    }

    // 将实体属性名映射到数据库列名
    const columnMap: Record<string, string> = {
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

    // 构建字段选择：如果字段来自 session 表，使用 session.column，否则使用 website_event.column
    const selectColumn = isSessionColumn
      ? `session.${dbColumn}`
      : `website_event.${dbColumn}`;

    // 构建查询：使用原始 SQL，因为需要 JOIN session 表
    let excludeDomain = '';
    if (column === 'referrer_domain' || column === 'referrerDomain') {
      excludeDomain =
        "AND website_event.referrer_domain != website_event.hostname AND website_event.referrer_domain != ''";
    }

    let searchCondition = '';
    const queryParams: any[] = [websiteId, startDate, endDate];

    if (search) {
      searchCondition = `AND ${selectColumn} LIKE ?`;
      queryParams.push(`%${search}%`);
    }

    // 构建 JOIN 子句：如果字段来自 session 表，需要 JOIN session
    const joinClause = isSessionColumn
      ? 'INNER JOIN session ON session.session_id = website_event.session_id AND session.website_id = website_event.website_id'
      : '';

    // 构建 SQL 查询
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

    // 执行查询
    const results = await this.dataSource.query(query, queryParams);

    return results.map((r: any) => ({
      value: r.value,
      count: Number(r.count),
    }));
  }

  /**
   * 从 session_data 获取业务字段（userName / tenantName）的去重值列表，用于筛选下拉
   */
  async getSessionDataValueList(
    websiteId: string,
    dataKey: string,
    startDate: Date,
    endDate: Date,
    search?: string,
  ) {
    // dataKey 对应 session_data.data_key：'userName' | 'tenantName'
    const keyInDb = dataKey === 'userName' ? 'userName' : 'tenantName';
    let searchCondition = '';
    const queryParams: any[] = [websiteId, keyInDb, startDate, endDate];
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
    return results.map((r: any) => ({
      value: r.value,
      count: Number(r.count),
    }));
  }

  async getWebsiteSessions(
    websiteId: string,
    startDate: Date,
    endDate: Date,
    page: number = 1,
    pageSize: number = 20,
    search?: string,
    userName?: string,
    tenantName?: string,
    filters: Record<string, any> = {},
  ) {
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
        // ✅ 添加业务用户信息字段
        'MAX(CASE WHEN sd.dataKey = "userName" THEN sd.stringValue END) as userName',
        'MAX(CASE WHEN sd.dataKey = "tenantName" THEN sd.stringValue END) as tenantName',
      ])
      .innerJoin(
        'session',
        'session',
        'session.id = event.sessionId AND session.websiteId = event.websiteId',
      )
      // ✅ LEFT JOIN session_data 表获取业务用户信息
      .leftJoin(
        'session_data',
        'sd',
        'sd.sessionId = session.id AND sd.websiteId = session.websiteId AND sd.dataKey IN ("userName", "tenantName")',
      )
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

    // ✅ 使用 HAVING 子句处理包含聚合字段的筛选
    if (search) {
      queryBuilder.having(
        '(session.distinctId LIKE :search OR session.city LIKE :search OR session.browser LIKE :search OR session.os LIKE :search OR session.device LIKE :search OR MAX(CASE WHEN sd.dataKey = "userName" THEN sd.stringValue END) LIKE :search OR MAX(CASE WHEN sd.dataKey = "tenantName" THEN sd.stringValue END) LIKE :search)',
        { search: `%${search}%` },
      );
    }

    // ✅ 精确筛选 userName
    if (userName) {
      queryBuilder.andHaving(
        'MAX(CASE WHEN sd.dataKey = "userName" THEN sd.stringValue END) = :userName',
        { userName },
      );
    }

    // ✅ 精确筛选 tenantName
    if (tenantName) {
      queryBuilder.andHaving(
        'MAX(CASE WHEN sd.dataKey = "tenantName" THEN sd.stringValue END) = :tenantName',
        { tenantName },
      );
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

  async getWebsiteSession(websiteId: string, sessionId: string) {
    // 先验证session存在且归属正确（防止越权访问）
    const sessionCheck = await this.sessionRepository.findOne({
      where: {
        id: sessionId,
        websiteId: websiteId,
      },
      select: ['id'],
    });

    if (!sessionCheck) {
      throw new NotFoundException('Session not found or access denied');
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
        // ✅ 添加业务用户信息字段
        'MAX(CASE WHEN sd.dataKey = "userName" THEN sd.stringValue END) as userName',
        'MAX(CASE WHEN sd.dataKey = "tenantName" THEN sd.stringValue END) as tenantName',
      ])
      .innerJoin(
        'session',
        'session',
        'session.id = event.sessionId AND session.websiteId = event.websiteId',
      )
      // ✅ LEFT JOIN session_data 表获取业务用户信息
      .leftJoin(
        'session_data',
        'sd',
        'sd.sessionId = session.id AND sd.websiteId = session.websiteId AND sd.dataKey IN ("userName", "tenantName")',
      )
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

  async getWebsiteEvents(
    websiteId: string,
    startDate: Date,
    endDate: Date,
    page: number = 1,
    pageSize: number = 20,
    search?: string,
    eventType?: number,
    filters: Record<string, any> = {},
  ) {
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
      .leftJoin(
        'session',
        'session',
        'session.session_id = event.session_id AND session.website_id = event.website_id',
      )
      .where('event.website_id = :websiteId', { websiteId })
      .andWhere('event.created_at BETWEEN :startDate AND :endDate', {
        startDate,
        endDate,
      });

    // 根据 eventType 过滤：1 = 浏览量（pageview），2 = 行为事件（custom event）
    if (eventType !== undefined) {
      queryBuilder.andWhere('event.event_type = :eventType', {
        eventType: Number(eventType),
      });
    }

    if (search) {
      if (eventType !== undefined) {
        // 如果指定了 eventType，根据类型搜索对应字段
        if (eventType === EVENT_TYPE.CUSTOM_EVENT) {
          queryBuilder.andWhere('event.event_name LIKE :search', {
            search: `%${search}%`,
          });
        } else if (eventType === EVENT_TYPE.PAGE_VIEW) {
          queryBuilder.andWhere('event.url_path LIKE :search', {
            search: `%${search}%`,
          });
        }
      } else {
        // 如果没有指定 eventType，搜索所有类型
        queryBuilder.andWhere(
          '((event.event_name LIKE :search AND event.event_type = :eventType) OR (event.url_path LIKE :search AND event.event_type = :pageViewType))',
          {
            search: `%${search}%`,
            eventType: EVENT_TYPE.CUSTOM_EVENT,
            pageViewType: EVENT_TYPE.PAGE_VIEW,
          },
        );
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

    // Check if events have data
    const eventIds = data.map((e: any) => e.id);
    if (eventIds.length > 0) {
      const eventsWithData = await this.eventDataRepository
        .createQueryBuilder('eventData')
        .select('DISTINCT eventData.website_event_id', 'eventId')
        .where('eventData.website_id = :websiteId', { websiteId })
        .andWhere('eventData.website_event_id IN (:...eventIds)', { eventIds })
        .getRawMany();

      const hasDataSet = new Set(eventsWithData.map((e: any) => e.eventId));
      data.forEach((event: any) => {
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

  async getPageviewMetrics(
    websiteId: string,
    type: string,
    startDate: Date,
    endDate: Date,
    limit: number = 500,
    offset: number = 0,
    filters: Record<string, any> = {},
  ) {
    const normalizedFilters = this.normalizeFilters(filters);
    const needJoinSession = this.hasSessionFilters(normalizedFilters);
    const { conditionSql: filterConditions, params: filterParams } =
      this.buildSqlFilterConditions(normalizedFilters, {
        eventAlias: 'website_event',
        sessionAlias: 'session',
      });
    const joinSessionClause = needJoinSession
      ? ' LEFT JOIN session ON session.session_id = website_event.session_id AND session.website_id = website_event.website_id'
      : '';
    // Map type to column
    const columnMap: Record<string, string> = {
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
    // 将实体属性名映射到数据库列名
    const dbColumnMap: Record<string, string> = {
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

    // 处理 entry 和 exit 类型：需要使用子查询来找到每个 visit_id 的第一条或最后一条记录
    if (type === 'entry' || type === 'exit') {
      const order = type === 'entry' ? 'ASC' : 'DESC';
      const orderClause =
        order === 'ASC' ? 'MIN(created_at)' : 'MAX(created_at)';

      // 构建 SQL 查询：使用子查询来找到每个 visit_id 的第一条或最后一条记录
      // 使用 MIN/MAX 而不是窗口函数，兼容更多 MySQL 版本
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
        EVENT_TYPE.CUSTOM_EVENT,
        websiteId,
        startDate,
        endDate,
        EVENT_TYPE.CUSTOM_EVENT,
        websiteId,
        startDate,
        endDate,
        EVENT_TYPE.CUSTOM_EVENT,
        ...filterParams,
      ];

      const results = await this.dataSource.query(query, [
        ...queryParams,
        limit,
        offset,
      ]);

      return results.map((r: any) => ({ x: r.x, y: Number(r.y) }));
    }

    // 普通类型的查询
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
        eventType: EVENT_TYPE.CUSTOM_EVENT,
      });

    if (excludeDomain) {
      queryBuilder
        .andWhere('event.referrer_domain != event.hostname')
        .andWhere("event.referrer_domain != ''");
    }

    if (needJoinSession) {
      queryBuilder.innerJoin(
        'session',
        'session',
        'session.session_id = event.session_id AND session.website_id = event.website_id',
      );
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

    return results.map((r: any) => ({ x: r.x, y: Number(r.y) }));
  }

  async getSessionMetrics(
    websiteId: string,
    type: string,
    startDate: Date,
    endDate: Date,
    limit: number = 500,
    offset: number = 0,
    filters: Record<string, any> = {},
  ) {
    const normalizedFilters = this.normalizeFilters(filters);
    const columnMap: Record<string, string> = {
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
    } else {
      // 使用 session 表的字段
      column = `session.${column}`;
    }

    const queryBuilder = this.websiteEventRepository
      .createQueryBuilder('event')
      .select(column, 'x')
      .addSelect('COUNT(DISTINCT event.session_id)', 'y')
      .innerJoin(
        'session',
        'session',
        'session.session_id = event.session_id AND session.website_id = event.website_id',
      )
      .where('event.website_id = :websiteId', { websiteId })
      .andWhere('event.created_at BETWEEN :startDate AND :endDate', {
        startDate,
        endDate,
      })
      .andWhere('event.event_type != :eventType', {
        eventType: EVENT_TYPE.CUSTOM_EVENT,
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

    return results.map((r: any) => ({
      x: r.x,
      y: Number(r.y),
      ...(r.country && { country: r.country }),
    }));
  }

  async getEventMetrics(
    websiteId: string,
    type: string,
    startDate: Date,
    endDate: Date,
    limit: number = 500,
    offset: number = 0,
    filters: Record<string, any> = {},
  ) {
    const normalizedFilters = this.normalizeFilters(filters);
    const needJoinSession = this.hasSessionFilters(normalizedFilters);
    const columnMap: Record<string, string> = {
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
        eventType: EVENT_TYPE.CUSTOM_EVENT,
      });

    if (needJoinSession) {
      queryBuilder.innerJoin(
        'session',
        'session',
        'session.session_id = event.session_id AND session.website_id = event.website_id',
      );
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

    return results.map((r: any) => ({ x: r.x, y: Number(r.y) }));
  }

  async getWebsiteSessionStats(
    websiteId: string,
    startDate: Date,
    endDate: Date,
    filters: Record<string, any> = {},
  ) {
    const normalizedFilters = this.normalizeFilters(filters);
    const queryBuilder = this.websiteEventRepository
      .createQueryBuilder('event')
      .select('COUNT(*)', 'pageviews')
      .addSelect('COUNT(DISTINCT event.session_id)', 'visitors')
      .addSelect('COUNT(DISTINCT event.visit_id)', 'visits')
      .addSelect('COUNT(DISTINCT session.country)', 'countries')
      .addSelect(
        'SUM(CASE WHEN event.event_type = 2 THEN 1 ELSE 0 END)',
        'events',
      )
      .innerJoin(
        'session',
        'session',
        'session.session_id = event.session_id AND session.website_id = event.website_id',
      )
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

  async getWeeklyTraffic(
    websiteId: string,
    startDate: Date,
    endDate: Date,
    filters: Record<string, any> = {},
  ) {
    try {
      const normalizedFilters = this.normalizeFilters(filters);
      const needJoinSession = this.hasSessionFilters(normalizedFilters);
      const { conditionSql: filterConditions, params: filterParams } =
        this.buildSqlFilterConditions(normalizedFilters, {
          eventAlias: 'website_event',
          sessionAlias: 'session',
        });
      const joinSessionClause = needJoinSession
        ? ' LEFT JOIN session ON session.session_id = website_event.session_id AND session.website_id = website_event.website_id'
        : '';

      // 获取每周流量数据（按星期和小时分组）
      // 使用 DATE_FORMAT(..., '%w') 返回 0-6（0=Sunday, 6=Saturday），与老系统保持一致
      // 使用 DATE_FORMAT(..., '%H') 返回 0-23 的小时
      // 注意：GROUP BY 中不能使用别名，需要使用完整的表达式
      const results = await this.dataSource.query(
        `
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
        `,
        [
          websiteId,
          EVENT_TYPE.CUSTOM_EVENT,
          startDate,
          endDate,
          ...filterParams,
        ],
      );

      // 格式化为7天x24小时的数组
      const days = [];
      for (let i = 0; i < 7; i++) {
        days.push([]);
        for (let j = 0; j < 24; j++) {
          const match = results.find(
            (r: any) => Number(r.dayOfWeek) === i && Number(r.hour) === j,
          );
          days[i].push(match ? Number(match.value) : 0);
        }
      }

      return days;
    } catch (error) {
      // 即使出错也返回空数组结构，确保前端能正常显示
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

  async getSessionActivity(
    websiteId: string,
    sessionId: string,
    startDate: Date,
    endDate: Date,
  ) {
    // 先验证session存在且归属正确（防止越权访问）
    const sessionCheck = await this.sessionRepository.findOne({
      where: {
        id: sessionId,
        websiteId: websiteId,
      },
      select: ['id'],
    });

    if (!sessionCheck) {
      throw new NotFoundException('Session not found or access denied');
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

    // Check if events have data
    const eventIds = events.map((e: any) => e.eventId);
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

      const hasDataSet = new Set(eventsWithData.map((e: any) => e.eventId));
      events.forEach((event: any) => {
        event.hasData = hasDataSet.has(event.eventId);
      });
    }

    return events;
  }

  async getSessionData(websiteId: string, sessionId: string) {
    // 先验证session存在且归属正确（防止越权访问）
    const sessionCheck = await this.sessionRepository.findOne({
      where: {
        id: sessionId,
        websiteId: websiteId,
      },
      select: ['id'],
    });

    if (!sessionCheck) {
      throw new NotFoundException('Session not found or access denied');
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

  async getEventDataEvents(
    websiteId: string,
    startDate: Date,
    endDate: Date,
    eventName?: string,
  ) {
    const queryBuilder = this.eventDataRepository
      .createQueryBuilder('eventData')
      .leftJoin(
        'website_event',
        'event',
        'event.event_id = eventData.website_event_id',
      )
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

    return results.map((r: any) => ({
      eventName: r.eventName,
      count: Number(r.count),
    }));
  }

  async getEventData(websiteId: string, eventId: string) {
    // 先验证event存在且归属正确（防止越权访问）
    const eventCheck = await this.websiteEventRepository.findOne({
      where: {
        id: eventId,
        websiteId: websiteId,
      },
      select: ['id'],
    });

    if (!eventCheck) {
      throw new NotFoundException('Event not found or access denied');
    }

    const data = await this.eventDataRepository
      .createQueryBuilder('eventData')
      .leftJoin(
        'website_event',
        'event',
        'event.event_id = eventData.website_event_id',
      )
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

  async getEventDataStats(websiteId: string, startDate: Date, endDate: Date) {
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

  async getEventDataProperties(
    websiteId: string,
    startDate: Date,
    endDate: Date,
  ) {
    const results = await this.eventDataRepository
      .createQueryBuilder('eventData')
      .leftJoin(
        'website_event',
        'event',
        'event.event_id = eventData.website_event_id AND event.website_id = eventData.website_id',
      )
      .select('event.event_name', 'eventName')
      .addSelect('eventData.data_key', 'propertyName')
      .addSelect('COUNT(*)', 'total')
      .where('eventData.website_id = :websiteId', { websiteId })
      .andWhere('eventData.created_at BETWEEN :startDate AND :endDate', {
        startDate,
        endDate,
      })
      .andWhere(
        '(event.created_at IS NULL OR event.created_at BETWEEN :startDate AND :endDate)',
        {
          startDate,
          endDate,
        },
      )
      .groupBy('event.event_name')
      .addGroupBy('eventData.data_key')
      .orderBy('total', 'DESC')
      .limit(500)
      .getRawMany();

    return results.map((r: any) => ({
      eventName: r.eventName || '',
      propertyName: r.propertyName,
      total: Number(r.total) || 0,
    }));
  }

  async getEventDataValues(
    websiteId: string,
    propertyName: string,
    startDate: Date,
    endDate: Date,
    eventName?: string,
  ) {
    const queryBuilder = this.eventDataRepository
      .createQueryBuilder('eventData')
      .leftJoin(
        'website_event',
        'event',
        'event.event_id = eventData.website_event_id',
      )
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

    return results.map((r: any) => ({
      value: r.value,
      total: Number(r.count) || 0,
    }));
  }

  async getEventStats(
    websiteId: string,
    startDate: Date,
    endDate: Date,
    unit: string = 'day',
    filters: Record<string, any> = {},
  ) {
    // 简化的日期格式化函数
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
        eventType: EVENT_TYPE.CUSTOM_EVENT,
      })
      .andWhere('event.event_name IS NOT NULL')
      .groupBy('x')
      .addGroupBy('t')
      .orderBy('t', 'ASC');

    if (needJoinSession) {
      queryBuilder.innerJoin(
        'session',
        'session',
        'session.session_id = event.session_id AND session.website_id = event.website_id',
      );
    }

    this.applyFiltersToQueryBuilder(queryBuilder, normalizedFilters, {
      eventAlias: 'event',
      sessionAlias: 'session',
    });

    const results = await queryBuilder.getRawMany();

    return results.map((r: any) => ({ x: r.x, t: r.t, y: Number(r.y) }));
  }

  async getEventDataFields(websiteId: string, startDate: Date, endDate: Date) {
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

    return results.map((r: any) => ({
      field: r.field,
      dataType: Number(r.dataType),
      count: Number(r.count),
    }));
  }

  async getSessionDataProperties(websiteId: string) {
    const results = await this.sessionDataRepository
      .createQueryBuilder('sessionData')
      .select('sessionData.dataKey', 'property')
      .addSelect('COUNT(DISTINCT sessionData.sessionId)', 'count')
      .where('sessionData.websiteId = :websiteId', { websiteId })
      .groupBy('sessionData.dataKey')
      .orderBy('count', 'DESC')
      .getRawMany();

    return results.map((r: any) => ({
      property: r.property,
      count: Number(r.count),
    }));
  }

  async getSessionDataValues(websiteId: string, propertyName: string) {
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

    return results.map((r: any) => ({
      value: r.value,
      count: Number(r.count),
    }));
  }

  async getChannelMetrics(
    websiteId: string,
    startDate: Date,
    endDate: Date,
    filters: Record<string, any> = {},
  ) {
    // 常量定义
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

    // 构建过滤条件（支持 eq/neq/contains 等操作符前缀）
    const normalizedFilters = this.normalizeFilters(filters);
    const { conditionSql: baseConditions, params: baseParams } =
      this.buildSqlFilterConditions(normalizedFilters, {
        eventAlias: 'website_event',
        sessionAlias: 'session',
      });
    let filterConditions = baseConditions;
    const filterParams: any[] = [...baseParams];

    const userNameFilter = filters.user_name ?? filters.userName;
    if (userNameFilter) {
      const { operator, value } = this.parseFilterValue(userNameFilter);
      if (value !== undefined && value !== null && value !== '') {
        const column =
          "SELECT sd.string_value FROM session_data sd WHERE sd.session_id = website_event.session_id AND sd.website_id = website_event.website_id AND sd.data_key = 'userName' LIMIT 1";
        if (operator === 'c') {
          filterConditions += ` AND (${column}) LIKE ?`;
          filterParams.push(`%${value}%`);
        } else if (operator === 'dnc') {
          filterConditions += ` AND (${column}) NOT LIKE ?`;
          filterParams.push(`%${value}%`);
        } else if (operator === 'neq') {
          filterConditions += ` AND (${column}) != ?`;
          filterParams.push(value);
        } else {
          filterConditions += ` AND (${column}) = ?`;
          filterParams.push(value);
        }
      }
    }

    const tenantNameFilter = filters.tenant_name ?? filters.tenantName;
    if (tenantNameFilter) {
      const { operator, value } = this.parseFilterValue(tenantNameFilter);
      if (value !== undefined && value !== null && value !== '') {
        const column =
          "SELECT sd.string_value FROM session_data sd WHERE sd.session_id = website_event.session_id AND sd.website_id = website_event.website_id AND sd.data_key = 'tenantName' LIMIT 1";
        if (operator === 'c') {
          filterConditions += ` AND (${column}) LIKE ?`;
          filterParams.push(`%${value}%`);
        } else if (operator === 'dnc') {
          filterConditions += ` AND (${column}) NOT LIKE ?`;
          filterParams.push(`%${value}%`);
        } else if (operator === 'neq') {
          filterConditions += ` AND (${column}) != ?`;
          filterParams.push(value);
        } else {
          filterConditions += ` AND (${column}) = ?`;
          filterParams.push(value);
        }
      }
    }

    // 是否需要 join session（user_name/tenant_name 用子查询，不需 join）
    const needJoinSession = this.hasSessionFilters(normalizedFilters);
    const joinSessionClause = needJoinSession
      ? ' LEFT JOIN session ON session.session_id = website_event.session_id AND session.website_id = website_event.website_id'
      : '';

    // 构建 LIKE 子句辅助函数
    const buildLikeClause = (column: string, values: string[]): string => {
      return values
        .map((val) => `${column} LIKE '%${val.replace(/'/g, "''")}%'`)
        .join(' OR ');
    };

    // 构建 SQL 查询：使用子查询来分类渠道（兼容更多 MySQL 版本）
    // 确保 joinSessionClause 前后有正确的空格
    const joinClause = joinSessionClause ? joinSessionClause : '';
    // 使用 COALESCE 处理 null 值，将 null 转换为空字符串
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
      EVENT_TYPE.CUSTOM_EVENT,
      startDate,
      endDate,
      ...filterParams,
    ];

    const results = await this.dataSource.query(query, queryParams);

    return results.map((r: any) => ({ x: r.x, y: Number(r.y) }));
  }

  async getChannelExpandedMetrics(
    websiteId: string,
    startDate: Date,
    endDate: Date,
    limit: number = 500,
    offset: number = 0,
  ) {
    // 常量定义（与 getChannelMetrics 相同）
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

    // 构建 LIKE 子句辅助函数
    const buildLikeClause = (column: string, values: string[]): string => {
      return values
        .map((val) => `${column} LIKE '%${val.replace(/'/g, "''")}%'`)
        .join(' OR ');
    };

    // 使用嵌套子查询结构（兼容更多 MySQL 版本，不使用 WITH 子句）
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
      EVENT_TYPE.CUSTOM_EVENT,
      startDate,
      endDate,
      limit,
      offset,
    ]);

    return results.map((r: any) => ({
      name: r.name,
      pageviews: Number(r.pageviews) || 0,
      visitors: Number(r.visitors) || 0,
      visits: Number(r.visits) || 0,
      bounces: Number(r.bounces) || 0,
      totaltime: Number(r.totaltime) || 0,
    }));
  }

  async getExpandedMetrics(
    websiteId: string,
    type: string,
    startDate: Date,
    endDate: Date,
    unit: string = 'day',
    limit: number = 500,
    offset: number = 0,
    filters: Record<string, any> = {},
  ) {
    // Session columns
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

    // Event columns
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
      return this.getSessionExpandedMetrics(
        websiteId,
        type,
        startDate,
        endDate,
        limit,
        offset,
        filters,
      );
    }

    if (EVENT_COLUMNS.includes(type)) {
      if (type === 'event') {
        return this.getEventExpandedMetrics(
          websiteId,
          type,
          startDate,
          endDate,
          limit,
          offset,
          filters,
        );
      } else {
        return this.getPageviewExpandedMetrics(
          websiteId,
          type,
          startDate,
          endDate,
          limit,
          offset,
          filters,
        );
      }
    }

    if (type === 'channel') {
      return this.getChannelExpandedMetrics(
        websiteId,
        startDate,
        endDate,
        limit,
        offset,
      );
    }

    throw new ForbiddenException('Invalid metric type');
  }

  async getSessionExpandedMetrics(
    websiteId: string,
    type: string,
    startDate: Date,
    endDate: Date,
    limit: number = 500,
    offset: number = 0,
    filters: Record<string, any> = {},
  ) {
    const normalizedFilters = this.normalizeFilters(filters);
    const { conditionSql: filterConditions, params: filterParams } =
      this.buildSqlFilterConditions(normalizedFilters, {
        eventAlias: 'website_event',
        sessionAlias: 'session',
      });
    const columnMap: Record<string, string> = {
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

    // 处理language类型
    if (type === 'language') {
      column = 'LOWER(LEFT(session.language, 2))';
    } else {
      column = `session.${column}`;
    }

    // 构建SQL查询
    // 注意：在SQL中使用数据库字段名（snake_case）
    const countrySelect = includeCountry ? ', session.country as country' : '';
    const countryGroupByInner = includeCountry ? ', session.country' : '';
    const countryGroupByOuter = includeCountry ? ', country' : '';

    // 对于language类型，column已经是函数表达式，不需要session.前缀
    const selectColumn =
      type === 'language' ? column : `session.${columnMap[type]}`;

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
      EVENT_TYPE.CUSTOM_EVENT,
      ...filterParams,
      limit,
      offset,
    ]);

    return results.map((r: any) => ({
      name: r.name,
      pageviews: Number(r.pageviews) || 0,
      visitors: Number(r.visitors) || 0,
      visits: Number(r.visits) || 0,
      bounces: Number(r.bounces) || 0,
      totaltime: Number(r.totaltime) || 0,
      ...(r.country && { country: r.country }),
    }));
  }

  async getPageviewExpandedMetrics(
    websiteId: string,
    type: string,
    startDate: Date,
    endDate: Date,
    limit: number = 500,
    offset: number = 0,
    filters: Record<string, any> = {},
  ) {
    const normalizedFilters = this.normalizeFilters(filters);
    const needJoinSession = this.hasSessionFilters(normalizedFilters);
    const { conditionSql: filterConditions, params: filterParams } =
      this.buildSqlFilterConditions(normalizedFilters, {
        eventAlias: 'website_event',
        sessionAlias: 'session',
      });
    const joinSessionClause = needJoinSession
      ? ' LEFT JOIN session ON session.session_id = website_event.session_id AND session.website_id = website_event.website_id'
      : '';
    const columnMap: Record<string, string> = {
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

    // 处理entry和exit类型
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

    const queryParams =
      type === 'entry' || type === 'exit'
        ? [
            websiteId,
            startDate,
            endDate,
            EVENT_TYPE.CUSTOM_EVENT,
            websiteId,
            startDate,
            endDate,
            EVENT_TYPE.CUSTOM_EVENT,
            ...filterParams,
            limit,
            offset,
          ]
        : [
            websiteId,
            startDate,
            endDate,
            EVENT_TYPE.CUSTOM_EVENT,
            ...filterParams,
            limit,
            offset,
          ];

    const results = await this.dataSource.query(query, queryParams);

    return results.map((r: any) => ({
      name: r.name,
      pageviews: Number(r.pageviews) || 0,
      visitors: Number(r.visitors) || 0,
      visits: Number(r.visits) || 0,
      bounces: Number(r.bounces) || 0,
      totaltime: Number(r.totaltime) || 0,
    }));
  }

  async getEventExpandedMetrics(
    websiteId: string,
    type: string,
    startDate: Date,
    endDate: Date,
    limit: number = 500,
    offset: number = 0,
    filters: Record<string, any> = {},
  ) {
    const normalizedFilters = this.normalizeFilters(filters);
    const needJoinSession = this.hasSessionFilters(normalizedFilters);
    const { conditionSql: filterConditions, params: filterParams } =
      this.buildSqlFilterConditions(normalizedFilters, {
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
      EVENT_TYPE.CUSTOM_EVENT,
      ...filterParams,
      limit,
      offset,
    ]);

    return results.map((r: any) => ({
      name: r.name,
      pageviews: Number(r.pageviews) || 0,
      visitors: Number(r.visitors) || 0,
      visits: Number(r.visits) || 0,
      bounces: Number(r.bounces) || 0,
      totaltime: Number(r.totaltime) || 0,
    }));
  }
}
