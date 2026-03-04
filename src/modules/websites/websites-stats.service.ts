import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { WebsiteEvent } from '../../entities/website-event.entity';
import { Session } from '../../entities/session.entity';
import { DEFAULT_RESET_DATE } from '../../constant/Constants';

@Injectable()
export class WebsitesStatsService {
  constructor(
    @InjectRepository(WebsiteEvent)
    private websiteEventRepository: Repository<WebsiteEvent>,
    @InjectRepository(Session)
    private sessionRepository: Repository<Session>,
  ) {}

  private normalizeFilters(raw: Record<string, any> = {}) {
    const filters: Record<string, any> = {};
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
      (key) => filters[key] !== undefined && filters[key] !== null && filters[key] !== '',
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

  async getWebsiteStats(
    websiteId: string,
    startDate: Date,
    endDate: Date,
    filters: Record<string, any> = {},
  ) {
    const normalizedFilters = this.normalizeFilters(filters);
    const needJoinSession = this.hasSessionFilters(normalizedFilters);
    // 查询页面浏览量、访客数、访问数、跳出率、总时长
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

    const events = await queryBuilder.getRawMany();

    const pageviews = events.reduce((sum, e) => sum + Number(e.count), 0);
    const visitors = new Set(events.map((e) => e.sessionId)).size;
    const visits = new Set(events.map((e) => e.visitId)).size;
    const bounces = events.filter((e) => Number(e.count) === 1).length;

    // 计算总时长（秒）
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

  async getWebsiteDateRange(websiteId: string) {
    const result = await this.websiteEventRepository
      .createQueryBuilder('event')
      .select('MIN(event.createdAt)', 'startDate')
      .addSelect('MAX(event.createdAt)', 'endDate')
      .where('event.websiteId = :websiteId', { websiteId })
      .andWhere('event.createdAt >= :startDate', {
        startDate: new Date(DEFAULT_RESET_DATE),
      })
      .getRawOne();

    return result || null;
  }
}
