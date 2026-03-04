import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Report } from '../../entities/report.entity';
import { WebsiteEvent } from '../../entities/website-event.entity';
import { Session } from '../../entities/session.entity';
import { Segment } from '../../entities/segment.entity';
import { CreateReportDto } from './dto/create-report.dto';
import { UpdateReportDto } from './dto/update-report.dto';
import { BreakdownParametersDto } from './dto/breakdown.dto';
import { GoalParametersDto } from './dto/goal.dto';
import { FunnelParametersDto } from './dto/funnel.dto';
import { JourneyParametersDto } from './dto/journey.dto';
import { uuid } from '../../common/utils/uuid.util';
import { EVENT_TYPE } from '../../constant/EventTypes';

@Injectable()
export class ReportsService {
  constructor(
    @InjectRepository(Report)
    private reportRepository: Repository<Report>,
    @InjectRepository(WebsiteEvent)
    private websiteEventRepository: Repository<WebsiteEvent>,
    @InjectRepository(Session)
    private sessionRepository: Repository<Session>,
    @InjectRepository(Segment)
    private segmentRepository: Repository<Segment>,
    private dataSource: DataSource,
  ) {}

  private buildSegmentFilters(segment?: Segment) {
    if (!segment?.parameters) {
      return {};
    }

    const filters = segment.parameters?.filters;
    const filterObject: Record<string, any> = {};

    if (Array.isArray(filters)) {
      filters.forEach((filter) => {
        if (!filter?.name) return;
        const value = filter?.value;
        if (value === undefined || value === null || value === '') return;
        const operator = filter?.operator;
        filterObject[filter.name] = operator ? `${operator}.${value}` : value;
      });
    } else if (filters && typeof filters === 'object') {
      Object.assign(filterObject, filters);
    }

    if (segment.type === 'cohort') {
      const action = segment.parameters?.action;
      if (action?.type && action?.value) {
        if (action.type === 'path') {
          filterObject.path = `eq.${action.value}`;
        } else if (action.type === 'event') {
          filterObject.event = `eq.${action.value}`;
        }
      }
    }

    return filterObject;
  }

  private async resolveFilters(
    websiteId: string,
    filters: Record<string, any> = {},
  ) {
    const segmentIds = [filters?.segment, filters?.cohort].filter(Boolean);
    if (!segmentIds.length) {
      return filters || {};
    }

    let mergedFilters: Record<string, any> = {};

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

  async findAll(
    websiteId: string,
    type?: string,
    page: number = 1,
    pageSize: number = 20,
    search?: string,
  ) {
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

  async findOne(reportId: string) {
    const report = await this.reportRepository.findOne({
      where: { id: reportId },
    });

    if (!report) {
      throw new NotFoundException('Report not found');
    }

    return report;
  }

  async create(createReportDto: CreateReportDto, userId: string) {
    const report = this.reportRepository.create({
      id: createReportDto.id || uuid(),
      userId,
      websiteId: createReportDto.websiteId,
      type: createReportDto.type,
      name: createReportDto.name,
      description: createReportDto.description || '',
      parameters: createReportDto.parameters,
    });

    return this.reportRepository.save(report);
  }

  async update(reportId: string, updateReportDto: UpdateReportDto) {
    const report = await this.findOne(reportId);

    Object.assign(report, updateReportDto);

    return this.reportRepository.save(report);
  }

  async remove(reportId: string) {
    const report = await this.findOne(reportId);
    return this.reportRepository.remove(report);
  }

  async getBreakdown(
    websiteId: string,
    parameters: BreakdownParametersDto,
    filters: Record<string, any> = {},
  ) {
    const { startDate, endDate, fields } = parameters;
    const resolvedFilters = await this.resolveFilters(websiteId, filters);

    // FILTER_COLUMNS 映射
    const FILTER_COLUMNS: Record<string, string> = {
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

    // SESSION_COLUMNS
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

    // 判断是否需要 join session
    const needJoinSession = fields.some((name: string) =>
      SESSION_COLUMNS.includes(name),
    );

    // 构建字段选择
    const parseFields = (fields: string[]) => {
      return fields
        .map((name) => {
          const column = FILTER_COLUMNS[name] || `website_event.${name}`;
          return `${column} as \`${name}\``;
        })
        .join(', ');
    };

    const parseFieldsByName = (fields: string[]) => {
      return fields.map((name) => `\`${name}\``).join(', ');
    };

    // 构建过滤条件
    let filterConditions = '';
    const filterParams: any[] = [];

    if (resolvedFilters.path) {
      // 兼容 umami 风格的操作符前缀（如 eq.）
      let pathValue = resolvedFilters.path;
      let pathOperator = 'LIKE';
      if (typeof pathValue === 'string' && pathValue.startsWith('eq.')) {
        pathValue = pathValue.substring(3);
        pathOperator = '=';
      } else {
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

    // 构建 JOIN session 子句
    const joinSessionClause = needJoinSession
      ? 'LEFT JOIN session ON session.session_id = website_event.session_id AND session.website_id = website_event.website_id'
      : '';

    // 构建子查询 SQL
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

    // 构建主查询 SQL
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

    // 构建参数数组
    const queryParams: any[] = [
      websiteId,
      startDate,
      endDate,
      EVENT_TYPE.PAGE_VIEW,
      ...filterParams,
    ];

    // 执行查询
    const results = await this.dataSource.query(mainQuerySQL, queryParams);

    return results.map((r: any) => {
      const result: any = {
        views: Number(r.views) || 0,
        visitors: Number(r.visitors) || 0,
        visits: Number(r.visits) || 0,
        bounces: Number(r.bounces) || 0,
        totaltime: Number(r.totaltime) || 0,
      };

      // 添加字段值
      fields.forEach((field) => {
        result[field] = r[field] || null;
      });

      return result;
    });
  }

  async getJourney(
    websiteId: string,
    parameters: JourneyParametersDto,
    filters: Record<string, any> = {},
  ) {
    const { startDate, endDate, steps, startStep, endStep } = parameters;
    const resolvedFilters = await this.resolveFilters(websiteId, filters);

    // 构建过滤条件（使用 e1 作为表别名，因为子查询中使用的是 e1）
    let filterConditions = '';
    const filterParams: any[] = [];

    if (resolvedFilters.path) {
      // 处理 eq. 前缀，支持精确匹配
      let pathValue = resolvedFilters.path;
      let pathOperator = 'LIKE';
      if (pathValue.startsWith('eq.')) {
        pathValue = pathValue.substring(3);
        pathOperator = '=';
      } else {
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

    // 是否需要 join session
    const needJoinSession =
      resolvedFilters.country ||
      resolvedFilters.browser ||
      resolvedFilters.os ||
      resolvedFilters.device;
    const joinSessionClause = needJoinSession
      ? 'LEFT JOIN session ON session.session_id = e1.session_id AND session.website_id = e1.website_id'
      : '';

    // 构建 SELECT 子句，为每个步骤创建字段
    const selectFields: string[] = [];
    const maxFields: string[] = [];
    const groupByFields: string[] = [];

    for (let i = 1; i <= steps; i++) {
      selectFields.push(`s.e${i}`);
      maxFields.push(
        `MAX(CASE WHEN event_number = ${i} THEN event ELSE NULL END) AS e${i}`,
      );
      groupByFields.push(`s.e${i}`);
    }

    // 构建 WHERE 条件
    let whereConditions = '';
    const whereParams: any[] = [];

    if (startStep) {
      whereConditions += ' AND e1 = ?';
      whereParams.push(startStep);
    }

    if (endStep) {
      const endConditions: string[] = [];
      for (let i = 1; i < steps; i++) {
        const startQuery = i === 1 ? 'AND (' : 'OR ';
        endConditions.push(`${startQuery}(e${i} = ? AND e${i + 1} IS NULL)`);
        whereParams.push(endStep);
      }
      endConditions.push(`OR (e${steps} = ?))`);
      whereParams.push(endStep);
      whereConditions += ' ' + endConditions.join(' ');
    }

    // 构建查询：使用子查询来构建事件序列（兼容更多 MySQL 版本）
    // 使用自连接和 COUNT 来模拟 ROW_NUMBER() 窗口函数
    // 确保 joinSessionClause 前后有正确的空格
    const joinClause = joinSessionClause ? ` ${joinSessionClause}` : '';

    // 构建事件编号子查询（使用自连接模拟 ROW_NUMBER）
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

    // 构建序列聚合查询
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

    // 构建参数数组
    const queryParams: any[] = [
      websiteId,
      startDate,
      endDate,
      ...filterParams,
      ...whereParams,
    ];

    // 执行查询
    const results = await this.dataSource.query(query, queryParams);

    // 格式化结果，与前端期望的格式一致
    const formattedResults = results.map((row: any) => {
      const items: string[] = [];
      for (let i = 1; i <= steps; i++) {
        const value = row[`e${i}`];
        if (value) {
          items.push(value);
        }
      }

      // 移除连续的重复项
      const uniqueItems: string[] = [];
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

    const urlSet = new Set<string>();
    formattedResults.forEach((result: any) => {
      result.items.forEach((item: string) => {
        if (item && item.startsWith('/')) {
          urlSet.add(item);
        }
      });
    });

    if (urlSet.size === 0) {
      return formattedResults.map((result: any) => ({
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

    const titleMap = new Map<string, string>();
    titleRows.forEach((row: any) => {
      if (row.urlPath && row.pageTitle && !titleMap.has(row.urlPath)) {
        titleMap.set(row.urlPath, row.pageTitle);
      }
    });

    return formattedResults.map((result: any) => ({
      ...result,
      pageTitleItems: result.items.map(
        (item: string) => titleMap.get(item) || null,
      ),
    }));
  }

  async getAttribution(
    websiteId: string,
    parameters: BreakdownParametersDto,
    filters: Record<string, any> = {},
  ) {
    // TODO: 实现 attribution 报告逻辑
    return [];
  }

  async getFunnel(
    websiteId: string,
    parameters: FunnelParametersDto,
    filters: Record<string, any> = {},
  ) {
    const { startDate, endDate, window, steps } = parameters;
    const resolvedFilters = await this.resolveFilters(websiteId, filters);

    if (!steps || steps.length === 0) {
      return [];
    }

    // 构建过滤条件和参数数组的函数
    const buildFilterConditions = (
      tableAlias: string,
    ): { conditions: string; params: any[] } => {
      let conditions = '';
      const params: any[] = [];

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

    // 是否需要 join session
    const needJoinSession =
      resolvedFilters.country ||
      resolvedFilters.browser ||
      resolvedFilters.os ||
      resolvedFilters.device;
    const joinSessionClause = needJoinSession
      ? 'LEFT JOIN session ON session.session_id = event.session_id AND session.website_id = event.website_id'
      : '';
    const joinSessionClauseE1 = needJoinSession
      ? 'LEFT JOIN session ON session.session_id = e1.session_id AND session.website_id = e1.website_id'
      : '';

    // 构建每个步骤的查询
    const stepQueries: string[] = [];
    const stepParams: any[][] = [];

    for (let i = 0; i < steps.length; i++) {
      const step = steps[i];
      const levelNumber = i + 1;
      const column = step.type === 'path' ? 'url_path' : 'event_name';
      const eventType =
        step.type === 'path' ? EVENT_TYPE.PAGE_VIEW : EVENT_TYPE.CUSTOM_EVENT;

      let operator = '=';
      let stepValue = step.value;

      // 处理通配符
      if (step.value.startsWith('*') || step.value.endsWith('*')) {
        operator = 'LIKE';
        stepValue = step.value.replace(/^\*|\*$/g, '%');
      }

      if (levelNumber === 1) {
        // 第一步：查询所有匹配第一步的 session
        const { conditions: filterConditions, params: filterParams } =
          buildFilterConditions('event');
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
      } else {
        // 后续步骤：查询在前一步的 session 中，在时间窗口内完成当前步骤的 session
        // 这里简化实现：查询在前一步时间窗口内完成当前步骤的 session
        const previousStep = steps[i - 1];
        const previousColumn =
          previousStep.type === 'path' ? 'url_path' : 'event_name';
        const previousEventType =
          previousStep.type === 'path'
            ? EVENT_TYPE.PAGE_VIEW
            : EVENT_TYPE.CUSTOM_EVENT;

        let previousOperator = '=';
        let previousValue = previousStep.value;
        if (
          previousStep.value.startsWith('*') ||
          previousStep.value.endsWith('*')
        ) {
          previousOperator = 'LIKE';
          previousValue = previousStep.value.replace(/^\*|\*$/g, '%');
        }

        // 对于后续步骤，需要查询在前一步的 session 中，在时间窗口内完成当前步骤的 session
        // 使用子查询来查找前一步的 session，然后 JOIN 当前步骤的事件
        const { conditions: filterConditionsE1, params: filterParamsE1 } =
          buildFilterConditions('e1');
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
        // 参数顺序：previous_step 查询的参数 + e2 JOIN 的参数
        stepParams.push([
          // previous_step 子查询的参数
          websiteId,
          startDate,
          endDate,
          previousEventType,
          previousValue,
          ...filterParamsE1,
          // e2 JOIN 的参数
          websiteId,
          window,
          startDate,
          endDate,
          eventType,
          stepValue,
        ]);
      }
    }

    // 执行所有步骤的查询
    const results: any[] = [];
    for (let i = 0; i < stepQueries.length; i++) {
      const queryResult = await this.dataSource.query(
        stepQueries[i],
        stepParams[i],
      );
      results.push({
        level: i + 1,
        count: Number(queryResult?.[0]?.count) || 0,
      });
    }

    // 格式化结果，与前端期望的格式一致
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

  async getGoal(
    websiteId: string,
    parameters: GoalParametersDto,
    filters: Record<string, any> = {},
  ) {
    const { startDate, endDate, type, value } = parameters;
    const resolvedFilters = await this.resolveFilters(websiteId, filters);
    const eventType =
      type === 'path' ? EVENT_TYPE.PAGE_VIEW : EVENT_TYPE.CUSTOM_EVENT;
    const column = type === 'path' ? 'url_path' : 'event_name';

    // 构建基础查询条件
    const baseConditions: any = {
      websiteId,
      startDate,
      endDate,
    };

    // 构建过滤条件和参数数组
    let filterConditions = '';
    const filterParams: any[] = [];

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

    // 是否需要 join session（如果有 session 相关的过滤条件）
    const needJoinSession =
      resolvedFilters.country ||
      resolvedFilters.browser ||
      resolvedFilters.os ||
      resolvedFilters.device;
    const joinSessionClause = needJoinSession
      ? 'LEFT JOIN session ON session.session_id = website_event.session_id AND session.website_id = website_event.website_id'
      : '';

    // 查询匹配目标的 session 数量 (num)
    // 注意：column 是列名（url_path 或 event_name），不是用户输入，所以可以直接拼接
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

    // 查询总 session 数量 (total)
    const totalQuery = `
      SELECT COUNT(DISTINCT website_event.session_id) as total
      FROM website_event
      ${joinSessionClause}
      WHERE website_event.website_id = ?
        AND website_event.created_at BETWEEN ? AND ?
        ${filterConditions}
    `;

    // 构建参数数组（使用位置参数）
    const numParams: any[] = [
      websiteId,
      startDate,
      endDate,
      eventType,
      value,
      ...filterParams, // 添加所有过滤参数
    ];

    const totalParams: any[] = [
      websiteId,
      startDate,
      endDate,
      ...filterParams, // 添加所有过滤参数（与 numQuery 相同的顺序）
    ];

    // 执行查询
    const numResults = await this.dataSource.query(numQuery, numParams);
    const totalResults = await this.dataSource.query(totalQuery, totalParams);

    const numResult = numResults?.[0] || { num: 0 };
    const totalResult = totalResults?.[0] || { total: 0 };

    // 查询匹配目标的用户基础信息（distinct session）
    const joinSessionClauseForUsers =
      'LEFT JOIN session ON session.session_id = website_event.session_id AND session.website_id = website_event.website_id';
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

    const matchedUsersParams: any[] = [
      websiteId,
      startDate,
      endDate,
      eventType,
      value,
      ...filterParams,
    ];

    const matchedUsers =
      (await this.dataSource.query(matchedUsersQuery, matchedUsersParams)) || [];

    // 查询全部用户基础信息（distinct session）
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

    const totalUsersParams: any[] = [
      websiteId,
      startDate,
      endDate,
      ...filterParams,
    ];

    const totalUsers =
      (await this.dataSource.query(totalUsersQuery, totalUsersParams)) || [];

    // 返回结果，即使没有数据也返回默认值，这样前端可以显示转化率等信息
    return {
      num: Number(numResult.num) || 0,
      total: Number(totalResult.total) || 0,
      numUsers: matchedUsers,
      totalUsers: totalUsers,
    };
  }

  async getRevenue(
    websiteId: string,
    parameters: BreakdownParametersDto,
    filters: Record<string, any> = {},
  ) {
    // 返回格式应该包含 chart, total, country
    // TODO: 实现 revenue 报告逻辑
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

  async getUtm(
    websiteId: string,
    parameters: BreakdownParametersDto,
    filters: Record<string, any> = {},
  ) {
    const { startDate, endDate } = parameters;
    const resolvedFilters = await this.resolveFilters(websiteId, filters);
    const UTM_PARAMS = [
      'utm_campaign',
      'utm_content',
      'utm_medium',
      'utm_source',
      'utm_term',
    ];
    const result: Record<string, any[]> = {};

    // 构建过滤条件
    let filterConditions = '';
    const filterParams: any[] = [];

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

    // 是否需要 join session
    const needJoinSession =
      resolvedFilters.country ||
      resolvedFilters.browser ||
      resolvedFilters.os ||
      resolvedFilters.device;
    const joinSessionClause = needJoinSession
      ? 'LEFT JOIN session ON session.session_id = website_event.session_id AND session.website_id = website_event.website_id'
      : '';

    // 为每个 UTM 参数查询数据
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
        EVENT_TYPE.PAGE_VIEW,
        ...filterParams,
      ];

      const results = await this.dataSource.query(query, queryParams);
      result[param] = results.map((r: any) => ({
        utm: r.utm,
        views: Number(r.views) || 0,
      }));
    }

    return result;
  }

  async getRetention(
    websiteId: string,
    parameters: BreakdownParametersDto,
    filters: Record<string, any> = {},
  ) {
    let { startDate, endDate } = parameters;
    const resolvedFilters = await this.resolveFilters(websiteId, filters);

    // 处理日期格式：如果是字符串或数字（时间戳），转换为 Date 对象
    if (startDate && typeof startDate === 'string') {
      startDate = new Date(startDate);
    } else if (startDate && typeof startDate === 'number') {
      startDate = new Date(startDate);
    }

    if (endDate && typeof endDate === 'string') {
      endDate = new Date(endDate);
    } else if (endDate && typeof endDate === 'number') {
      endDate = new Date(endDate);
    }

    if (
      !startDate ||
      !endDate ||
      isNaN(startDate.getTime()) ||
      isNaN(endDate.getTime())
    ) {
      return [];
    }

    // 构建过滤条件
    let filterConditions = '';
    const filterParams: any[] = [];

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

    // 是否需要 join session
    const needJoinSession =
      resolvedFilters.country ||
      resolvedFilters.browser ||
      resolvedFilters.os ||
      resolvedFilters.device;
    const joinSessionClause = needJoinSession
      ? 'LEFT JOIN session ON session.session_id = website_event.session_id AND session.website_id = website_event.website_id'
      : '';

    // 构建 cohort 查询（计算每个 session 的首次访问日期）
    // 使用子查询替代 CTE，兼容 MySQL 5.7 及更早版本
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

    // 构建参数数组（由于子查询重复，需要重复参数）
    const queryParams: any[] = [
      // 第一个 cohort_items 子查询（用于 cohort_size）
      websiteId,
      startDate,
      endDate,
      ...filterParams,
      startDate,
      endDate,
      // user_activities 中的 cohort_items 子查询
      websiteId,
      startDate,
      endDate,
      ...filterParams,
      startDate,
      endDate,
      // user_activities 主查询
      websiteId,
      startDate,
      endDate,
      ...filterParams,
      // cohort_date 中的 cohort_items 子查询（用于 JOIN）
      websiteId,
      startDate,
      endDate,
      ...filterParams,
      startDate,
      endDate,
    ];

    try {
      const result = await this.dataSource.query(cohortQuery, queryParams);

      const formattedResult = result.map((row: any) => {
        // 处理日期格式
        let dateStr = row.date;
        if (dateStr instanceof Date) {
          dateStr = dateStr.toISOString().split('T')[0];
        } else if (typeof dateStr === 'string') {
          // 如果已经是字符串，确保格式正确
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
    } catch (error) {
      console.error('Error executing retention query:', error);
      console.error('Query:', cohortQuery);
      console.error('Params:', queryParams);
      return [];
    }
  }
}
