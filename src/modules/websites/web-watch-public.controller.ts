import {
  BadRequestException,
  Controller,
  Get,
  Param,
  Query,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import type { Repository } from 'typeorm';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { Public } from '../../common/public.decorator';
import { WebsitesStatsService } from './websites-stats.service';
import { WebsitesAnalyticsService } from './websites-analytics.service';
import { Segment } from '../../entities/segment.entity';
import { getCompareDate } from '../../common/utils/date.util';

type WebWatchDataKind = 'stats' | 'events' | 'sessions';

@ApiTags('Web Watch 公开数据')
@Public()
@Controller('public/web-watch')
export class WebWatchPublicController {
  constructor(
    private readonly websitesStatsService: WebsitesStatsService,
    private readonly websitesAnalyticsService: WebsitesAnalyticsService,
    @InjectRepository(Segment)
    private readonly segmentRepository: Repository<Segment>,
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
    query: Record<string, any> = {},
  ) {
    const segmentIds = [query?.segment, query?.cohort].filter(Boolean);
    if (!segmentIds.length) {
      return query || {};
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

    return { ...mergedFilters, ...(query || {}) };
  }

  private parseDataKind(raw?: string): WebWatchDataKind {
    const v = (raw || '').toLowerCase();
    if (v === 'stats' || v === 'events' || v === 'sessions') {
      return v;
    }
    throw new BadRequestException(
      'Query parameter "data" is required and must be one of: stats, events, sessions',
    );
  }

  @ApiOperation({
    summary:
      '公开埋点数据（免登录）。与 /api/websites/:websiteId 下 stats / events / sessions 能力一致，通过 data 区分类型',
  })
  @Get(':websiteId')
  @ApiQuery({
    name: 'data',
    required: true,
    enum: ['stats', 'events', 'sessions'],
    description: '数据类型：stats 概览 | events 事件列表 | sessions 会话列表',
  })
  @ApiQuery({ name: 'startAt', required: false, type: Number })
  @ApiQuery({ name: 'endAt', required: false, type: Number })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'pageSize', required: false, type: Number })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({ name: 'eventType', required: false, type: Number })
  @ApiQuery({ name: 'user_name', required: false, type: String })
  @ApiQuery({ name: 'tenant_name', required: false, type: String })
  @ApiQuery({ name: 'userName', required: false, type: String })
  @ApiQuery({ name: 'tenantName', required: false, type: String })
  async getPublicWebWatch(
    @Param('websiteId') websiteId: string,
    @Query('data') dataParam: string,
    @Query('startAt') startAt?: number,
    @Query('endAt') endAt?: number,
    @Query('page') page?: number,
    @Query('pageSize') pageSize?: number,
    @Query('search') search?: string,
    @Query('eventType') eventType?: number,
    @Query('user_name') userName?: string,
    @Query('tenant_name') tenantName?: string,
    @Query('userName') userNameAlias?: string,
    @Query('tenantName') tenantNameAlias?: string,
    @Query() query?: Record<string, any>,
  ) {
    const kind = this.parseDataKind(dataParam);
    const filters = await this.resolveFilters(websiteId, query || {});

    if (kind === 'stats') {
      const startDate = startAt
        ? new Date(startAt)
        : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      const endDate = endAt ? new Date(endAt) : new Date();

      const statsPayload = await this.websitesStatsService.getWebsiteStats(
        websiteId,
        startDate,
        endDate,
        filters,
      );

      const { startDate: compareStartDate, endDate: compareEndDate } =
        getCompareDate('prev', startDate, endDate);
      const comparison = await this.websitesStatsService.getWebsiteStats(
        websiteId,
        compareStartDate,
        compareEndDate,
        filters,
      );

      return { ...statsPayload, comparison };
    }

    if (kind === 'events') {
      const startDate = startAt
        ? new Date(startAt)
        : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      const endDate = endAt ? new Date(endAt) : new Date();

      return this.websitesAnalyticsService.getWebsiteEvents(
        websiteId,
        startDate,
        endDate,
        page ? Number(page) : 1,
        pageSize ? Number(pageSize) : 20,
        search,
        eventType ? Number(eventType) : undefined,
        filters,
      );
    }

    const startDate = startAt
      ? new Date(startAt)
      : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const endDate = endAt ? new Date(endAt) : new Date();
    const resolvedUserName = userName ?? userNameAlias;
    const resolvedTenantName = tenantName ?? tenantNameAlias;

    return this.websitesAnalyticsService.getWebsiteSessions(
      websiteId,
      startDate,
      endDate,
      page ? Number(page) : 1,
      pageSize ? Number(pageSize) : 20,
      search,
      resolvedUserName,
      resolvedTenantName,
      filters,
    );
  }
}
