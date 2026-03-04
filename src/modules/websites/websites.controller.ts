import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import type { Repository } from 'typeorm';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { WebsitesService } from './websites.service';
import { WebsitesStatsService } from './websites-stats.service';
import { WebsitesAnalyticsService } from './websites-analytics.service';
import { CreateWebsiteDto } from './dto/create-website.dto';
import { UpdateWebsiteDto } from './dto/update-website.dto';
import { TransferWebsiteDto } from './dto/transfer-website.dto';
import { JwtAuthGuard } from '../../core/guard/jwt.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { getCompareDate } from '../../common/utils/date.util';
import { Segment } from '../../entities/segment.entity';

@ApiTags('网站管理')
@Controller('websites')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class WebsitesController {
  constructor(
    private readonly websitesService: WebsitesService,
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

  @ApiOperation({ summary: '获取网站列表' })
  @Get()
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'pageSize', required: false, type: Number })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({ name: 'orderBy', required: false, type: String })
  @ApiQuery({ name: 'includeTeams', required: false, type: Boolean })
  async findAll(
    @Query('page') page?: number,
    @Query('pageSize') pageSize?: number,
    @Query('search') search?: string,
    @Query('orderBy') orderBy?: string,
    @Query('includeTeams') includeTeams?: boolean,
    @CurrentUser() user?: any,
  ) {
    return this.websitesService.findAll(
      user.userId,
      page ? Number(page) : 1,
      pageSize ? Number(pageSize) : 20,
      search,
      orderBy || 'name',
      includeTeams === true,
    );
  }

  @ApiOperation({ summary: '获取单个网站信息' })
  @Get(':websiteId')
  async findOne(
    @Param('websiteId') websiteId: string,
    @CurrentUser() user?: any,
  ) {
    const shareToken = user?.shareToken;
    if (
      !(await this.websitesService.canViewWebsite(user, websiteId, shareToken))
    ) {
      throw new ForbiddenException();
    }

    return this.websitesService.findOne(websiteId);
  }

  @ApiOperation({ summary: '创建网站' })
  @Post()
  async create(
    @Body() createWebsiteDto: CreateWebsiteDto,
    @CurrentUser() user?: any,
  ) {
    if (
      (createWebsiteDto.teamId &&
        !(await this.websitesService.canCreateTeamWebsite(
          user,
          createWebsiteDto.teamId,
        ))) ||
      !(await this.websitesService.canCreateWebsite(user))
    ) {
      throw new ForbiddenException();
    }

    return this.websitesService.create(createWebsiteDto, user.userId);
  }

  @ApiOperation({ summary: '更新网站信息' })
  @Post(':websiteId')
  async update(
    @Param('websiteId') websiteId: string,
    @Body() updateWebsiteDto: UpdateWebsiteDto,
    @CurrentUser() user?: any,
  ) {
    if (!(await this.websitesService.canUpdateWebsite(user, websiteId))) {
      throw new ForbiddenException();
    }

    return this.websitesService.update(websiteId, updateWebsiteDto);
  }

  @ApiOperation({ summary: '删除网站' })
  @Delete(':websiteId')
  async delete(
    @Param('websiteId') websiteId: string,
    @CurrentUser() user?: any,
  ) {
    if (!(await this.websitesService.canDeleteWebsite(user, websiteId))) {
      throw new ForbiddenException();
    }

    await this.websitesService.delete(websiteId);
    return { message: 'Website deleted successfully' };
  }

  @ApiOperation({ summary: '重置网站数据' })
  @Post(':websiteId/reset')
  async reset(
    @Param('websiteId') websiteId: string,
    @CurrentUser() user?: any,
  ) {
    if (!(await this.websitesService.canUpdateWebsite(user, websiteId))) {
      throw new ForbiddenException();
    }

    return this.websitesService.reset(websiteId);
  }

  @ApiOperation({ summary: '转移网站' })
  @Post(':websiteId/transfer')
  async transfer(
    @Param('websiteId') websiteId: string,
    @Body() transferDto: TransferWebsiteDto,
    @CurrentUser() user?: any,
  ) {
    if (transferDto.userId) {
      if (
        !(await this.websitesService.canTransferWebsiteToUser(
          user,
          websiteId,
          transferDto.userId,
        ))
      ) {
        throw new ForbiddenException();
      }
    } else if (transferDto.teamId) {
      if (
        !(await this.websitesService.canTransferWebsiteToTeam(
          user,
          websiteId,
          transferDto.teamId,
        ))
      ) {
        throw new ForbiddenException();
      }
    } else {
      throw new ForbiddenException('Either userId or teamId must be provided');
    }

    return this.websitesService.transfer(websiteId, transferDto);
  }

  @ApiOperation({ summary: '获取网站统计' })
  @Get(':websiteId/stats')
  @ApiQuery({ name: 'startAt', required: false, type: Number })
  @ApiQuery({ name: 'endAt', required: false, type: Number })
  async getStats(
    @Param('websiteId') websiteId: string,
    @Query('startAt') startAt?: number,
    @Query('endAt') endAt?: number,
    @Query() query?: Record<string, any>,
    @CurrentUser() user?: any,
  ) {
    const shareToken = user?.shareToken;
    if (
      !(await this.websitesService.canViewWebsite(user, websiteId, shareToken))
    ) {
      throw new ForbiddenException();
    }

    const startDate = startAt
      ? new Date(startAt)
      : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const endDate = endAt ? new Date(endAt) : new Date();

    const filters = await this.resolveFilters(websiteId, query || {});

    const data = await this.websitesStatsService.getWebsiteStats(
      websiteId,
      startDate,
      endDate,
      filters,
    );

    // 获取对比数据（上一周期）
    const { startDate: compareStartDate, endDate: compareEndDate } =
      getCompareDate('prev', startDate, endDate);
    const comparison = await this.websitesStatsService.getWebsiteStats(
      websiteId,
      compareStartDate,
      compareEndDate,
      filters,
    );

    return { ...data, comparison };
  }

  @ApiOperation({ summary: '获取网站日期范围' })
  @Get(':websiteId/daterange')
  async getDateRange(
    @Param('websiteId') websiteId: string,
    @CurrentUser() user?: any,
  ) {
    const shareToken = user?.shareToken;
    if (
      !(await this.websitesService.canViewWebsite(user, websiteId, shareToken))
    ) {
      throw new ForbiddenException();
    }

    return this.websitesStatsService.getWebsiteDateRange(websiteId);
  }

  @ApiOperation({ summary: '获取活跃访客数' })
  @Get(':websiteId/active')
  async getActiveVisitors(
    @Param('websiteId') websiteId: string,
    @CurrentUser() user?: any,
  ) {
    const shareToken = user?.shareToken;
    if (
      !(await this.websitesService.canViewWebsite(user, websiteId, shareToken))
    ) {
      throw new ForbiddenException();
    }

    return this.websitesAnalyticsService.getActiveVisitors(websiteId);
  }

  @ApiOperation({ summary: '获取页面浏览量统计' })
  @Get(':websiteId/pageviews')
  @ApiQuery({ name: 'startAt', required: false, type: Number })
  @ApiQuery({ name: 'endAt', required: false, type: Number })
  @ApiQuery({ name: 'unit', required: false, type: String })
  @ApiQuery({ name: 'compare', required: false, type: String })
  async getPageviews(
    @Param('websiteId') websiteId: string,
    @Query('startAt') startAt?: number,
    @Query('endAt') endAt?: number,
    @Query('unit') unit?: string,
    @Query('compare') compare?: string,
    @Query() query?: Record<string, any>,
    @CurrentUser() user?: any,
  ) {
    const shareToken = user?.shareToken;
    if (
      !(await this.websitesService.canViewWebsite(user, websiteId, shareToken))
    ) {
      throw new ForbiddenException();
    }

    const startDate = startAt
      ? new Date(startAt)
      : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const endDate = endAt ? new Date(endAt) : new Date();

    const filters = await this.resolveFilters(websiteId, query || {});

    const [pageviews, sessions] = await Promise.all([
      this.websitesAnalyticsService.getPageviewStats(
        websiteId,
        startDate,
        endDate,
        unit || 'day',
        filters,
      ),
      this.websitesAnalyticsService.getSessionStats(
        websiteId,
        startDate,
        endDate,
        unit || 'day',
        filters,
      ),
    ]);

    if (compare) {
      const { startDate: compareStartDate, endDate: compareEndDate } =
        getCompareDate(compare as 'prev' | 'next', startDate, endDate);

      const [comparePageviews, compareSessions] = await Promise.all([
        this.websitesAnalyticsService.getPageviewStats(
          websiteId,
          compareStartDate,
          compareEndDate,
          unit || 'day',
          filters,
        ),
        this.websitesAnalyticsService.getSessionStats(
          websiteId,
          compareStartDate,
          compareEndDate,
          unit || 'day',
          filters,
        ),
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

  @ApiOperation({ summary: '获取每周流量' })
  @Get(':websiteId/sessions/weekly')
  @ApiQuery({ name: 'startAt', required: true, type: Number })
  @ApiQuery({ name: 'endAt', required: true, type: Number })
  async getWeeklyTraffic(
    @Param('websiteId') websiteId: string,
    @Query('startAt') startAt: number,
    @Query('endAt') endAt: number,
    @Query() query?: Record<string, any>,
    @CurrentUser() user?: any,
  ) {
    const shareToken = user?.shareToken;
    if (
      !(await this.websitesService.canViewWebsite(user, websiteId, shareToken))
    ) {
      throw new ForbiddenException();
    }

    const startDate = new Date(startAt);
    const endDate = new Date(endAt);

    const filters = await this.resolveFilters(websiteId, query || {});

    return this.websitesAnalyticsService.getWeeklyTraffic(
      websiteId,
      startDate,
      endDate,
      filters,
    );
  }

  @ApiOperation({ summary: '获取会话统计' })
  @Get(':websiteId/sessions/stats')
  @ApiQuery({ name: 'startAt', required: true, type: Number })
  @ApiQuery({ name: 'endAt', required: true, type: Number })
  async getSessionStats(
    @Param('websiteId') websiteId: string,
    @Query('startAt') startAt: number,
    @Query('endAt') endAt: number,
    @Query() query?: Record<string, any>,
    @CurrentUser() user?: any,
  ) {
    const shareToken = user?.shareToken;
    if (
      !(await this.websitesService.canViewWebsite(user, websiteId, shareToken))
    ) {
      throw new ForbiddenException();
    }

    const startDate = new Date(startAt);
    const endDate = new Date(endAt);

    const filters = await this.resolveFilters(websiteId, query || {});

    const stats = await this.websitesAnalyticsService.getWebsiteSessionStats(
      websiteId,
      startDate,
      endDate,
      filters,
    );
    return Object.keys(stats).reduce(
      (obj, key) => {
        obj[key] = { value: stats[key] || 0 };
        return obj;
      },
      {} as Record<string, { value: number }>,
    );
  }

  @ApiOperation({ summary: '获取会话列表' })
  @Get(':websiteId/sessions')
  @ApiQuery({ name: 'startAt', required: false, type: Number })
  @ApiQuery({ name: 'endAt', required: false, type: Number })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'pageSize', required: false, type: Number })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({ name: 'user_name', required: false, type: String })
  @ApiQuery({ name: 'tenant_name', required: false, type: String })
  async getSessions(
    @Param('websiteId') websiteId: string,
    @Query('startAt') startAt?: number,
    @Query('endAt') endAt?: number,
    @Query('page') page?: number,
    @Query('pageSize') pageSize?: number,
    @Query('search') search?: string,
    @Query('user_name') userName?: string,
    @Query('tenant_name') tenantName?: string,
    @Query('userName') userNameAlias?: string,
    @Query('tenantName') tenantNameAlias?: string,
    @Query() query?: Record<string, any>,
    @CurrentUser() user?: any,
  ) {
    const shareToken = user?.shareToken;
    if (
      !(await this.websitesService.canViewWebsite(user, websiteId, shareToken))
    ) {
      throw new ForbiddenException();
    }

    const startDate = startAt
      ? new Date(startAt)
      : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const endDate = endAt ? new Date(endAt) : new Date();

    const filters = await this.resolveFilters(websiteId, query || {});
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

  @ApiOperation({ summary: '获取单个会话详情' })
  @Get(':websiteId/sessions/:sessionId')
  async getSession(
    @Param('websiteId') websiteId: string,
    @Param('sessionId') sessionId: string,
    @CurrentUser() user?: any,
  ) {
    const shareToken = user?.shareToken;
    if (
      !(await this.websitesService.canViewWebsite(user, websiteId, shareToken))
    ) {
      throw new ForbiddenException();
    }

    return this.websitesAnalyticsService.getWebsiteSession(
      websiteId,
      sessionId,
    );
  }

  @ApiOperation({ summary: '获取事件列表' })
  @Get(':websiteId/events')
  @ApiQuery({ name: 'startAt', required: false, type: Number })
  @ApiQuery({ name: 'endAt', required: false, type: Number })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'pageSize', required: false, type: Number })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({ name: 'eventType', required: false, type: Number })
  async getEvents(
    @Param('websiteId') websiteId: string,
    @Query('startAt') startAt?: number,
    @Query('endAt') endAt?: number,
    @Query('page') page?: number,
    @Query('pageSize') pageSize?: number,
    @Query('search') search?: string,
    @Query('eventType') eventType?: number,
    @Query() query?: Record<string, any>,
    @CurrentUser() user?: any,
  ) {
    const shareToken = user?.shareToken;
    if (
      !(await this.websitesService.canViewWebsite(user, websiteId, shareToken))
    ) {
      throw new ForbiddenException();
    }

    const startDate = startAt
      ? new Date(startAt)
      : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const endDate = endAt ? new Date(endAt) : new Date();

    const filters = await this.resolveFilters(websiteId, query || {});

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

  @ApiOperation({ summary: '获取事件统计系列数据' })
  @Get(':websiteId/events/series')
  @ApiQuery({ name: 'startAt', required: false, type: Number })
  @ApiQuery({ name: 'endAt', required: false, type: Number })
  @ApiQuery({ name: 'unit', required: false, type: String })
  @ApiQuery({ name: 'timezone', required: false, type: String })
  async getEventsSeries(
    @Param('websiteId') websiteId: string,
    @Query('startAt') startAt?: number,
    @Query('endAt') endAt?: number,
    @Query('unit') unit?: string,
    @Query('timezone') timezone?: string,
    @Query() query?: Record<string, any>,
    @CurrentUser() user?: any,
  ) {
    const shareToken = user?.shareToken;
    if (
      !(await this.websitesService.canViewWebsite(user, websiteId, shareToken))
    ) {
      throw new ForbiddenException();
    }

    const startDate = startAt
      ? new Date(startAt)
      : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const endDate = endAt ? new Date(endAt) : new Date();

    const filters = await this.resolveFilters(websiteId, query || {});

    return this.websitesAnalyticsService.getEventStats(
      websiteId,
      startDate,
      endDate,
      unit || 'day',
      filters,
    );
  }

  @ApiOperation({ summary: '获取指标数据' })
  @Get(':websiteId/metrics')
  @ApiQuery({ name: 'type', required: true, type: String })
  @ApiQuery({ name: 'startAt', required: false, type: Number })
  @ApiQuery({ name: 'endAt', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'offset', required: false, type: Number })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({ name: 'path', required: false, type: String })
  @ApiQuery({ name: 'referrer', required: false, type: String })
  @ApiQuery({ name: 'title', required: false, type: String })
  @ApiQuery({ name: 'country', required: false, type: String })
  @ApiQuery({ name: 'browser', required: false, type: String })
  @ApiQuery({ name: 'os', required: false, type: String })
  @ApiQuery({ name: 'device', required: false, type: String })
  async getMetrics(
    @Param('websiteId') websiteId: string,
    @Query('type') type: string,
    @Query('startAt') startAt?: number,
    @Query('endAt') endAt?: number,
    @Query('limit') limit?: number,
    @Query('offset') offset?: number,
    @Query('search') search?: string,
    @Query('path') path?: string,
    @Query('referrer') referrer?: string,
    @Query('title') title?: string,
    @Query('country') country?: string,
    @Query('browser') browser?: string,
    @Query('os') os?: string,
    @Query('device') device?: string,
    @Query() query?: Record<string, any>,
    @CurrentUser() user?: any,
  ) {
    const shareToken = user?.shareToken;
    if (
      !(await this.websitesService.canViewWebsite(user, websiteId, shareToken))
    ) {
      throw new ForbiddenException();
    }

    const startDate = startAt
      ? new Date(startAt)
      : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const endDate = endAt ? new Date(endAt) : new Date();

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
      return this.websitesAnalyticsService.getSessionMetrics(
        websiteId,
        type,
        startDate,
        endDate,
        limit ? Number(limit) : 500,
        offset ? Number(offset) : 0,
        filters,
      );
    }

    if (EVENT_COLUMNS.includes(type)) {
      if (type === 'event') {
        return this.websitesAnalyticsService.getEventMetrics(
          websiteId,
          type,
          startDate,
          endDate,
          limit ? Number(limit) : 500,
          offset ? Number(offset) : 0,
          filters,
        );
      } else {
        return this.websitesAnalyticsService.getPageviewMetrics(
          websiteId,
          type,
          startDate,
          endDate,
          limit ? Number(limit) : 500,
          offset ? Number(offset) : 0,
          filters,
        );
      }
    }

    if (type === 'channel') {
      return this.websitesAnalyticsService.getChannelMetrics(
        websiteId,
        startDate,
        endDate,
        filters,
      );
    }

    throw new ForbiddenException('Invalid metric type');
  }

  @ApiOperation({ summary: '获取展开的指标数据' })
  @Get(':websiteId/metrics/expanded')
  @ApiQuery({ name: 'type', required: true, type: String })
  @ApiQuery({ name: 'startAt', required: false, type: Number })
  @ApiQuery({ name: 'endAt', required: false, type: Number })
  @ApiQuery({ name: 'unit', required: false, type: String })
  @ApiQuery({ name: 'timezone', required: false, type: String })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'offset', required: false, type: Number })
  async getExpandedMetrics(
    @Param('websiteId') websiteId: string,
    @Query('type') type: string,
    @Query('startAt') startAt?: number,
    @Query('endAt') endAt?: number,
    @Query('unit') unit?: string,
    @Query('timezone') timezone?: string,
    @Query('limit') limit?: number,
    @Query('offset') offset?: number,
    @Query() query?: Record<string, any>,
    @CurrentUser() user?: any,
  ) {
    const shareToken = user?.shareToken;
    if (
      !(await this.websitesService.canViewWebsite(user, websiteId, shareToken))
    ) {
      throw new ForbiddenException();
    }

    const startDate = startAt
      ? new Date(startAt)
      : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const endDate = endAt ? new Date(endAt) : new Date();

    const filters = await this.resolveFilters(websiteId, query || {});

    return this.websitesAnalyticsService.getExpandedMetrics(
      websiteId,
      type,
      startDate,
      endDate,
      unit || 'day',
      limit ? Number(limit) : 500,
      offset ? Number(offset) : 0,
      filters,
    );
  }

  @ApiOperation({ summary: '获取值列表' })
  @Get(':websiteId/values')
  @ApiQuery({ name: 'type', required: true, type: String })
  @ApiQuery({ name: 'startAt', required: false, type: Number })
  @ApiQuery({ name: 'endAt', required: false, type: Number })
  @ApiQuery({ name: 'search', required: false, type: String })
  async getValues(
    @Param('websiteId') websiteId: string,
    @Query('type') type: string,
    @Query('startAt') startAt?: number,
    @Query('endAt') endAt?: number,
    @Query('search') search?: string,
    @CurrentUser() user?: any,
  ) {
    const shareToken = user?.shareToken;
    if (
      !(await this.websitesService.canViewWebsite(user, websiteId, shareToken))
    ) {
      throw new ForbiddenException();
    }

    const startDate = startAt
      ? new Date(startAt)
      : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const endDate = endAt ? new Date(endAt) : new Date();

    // Map type to column（含会话业务字段 userName / tenantName，来自 session_data）
    const columnMap: Record<string, string> = {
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
      throw new ForbiddenException('Invalid type');
    }

    return this.websitesAnalyticsService.getValues(
      websiteId,
      column,
      startDate,
      endDate,
      search,
    );
  }

  @ApiOperation({ summary: '获取会话活动' })
  @Get(':websiteId/sessions/:sessionId/activity')
  @ApiQuery({ name: 'startAt', required: true, type: Number })
  @ApiQuery({ name: 'endAt', required: true, type: Number })
  async getSessionActivity(
    @Param('websiteId') websiteId: string,
    @Param('sessionId') sessionId: string,
    @Query('startAt') startAt: number,
    @Query('endAt') endAt: number,
    @CurrentUser() user?: any,
  ) {
    const shareToken = user?.shareToken;
    if (
      !(await this.websitesService.canViewWebsite(user, websiteId, shareToken))
    ) {
      throw new ForbiddenException();
    }

    const startDate = new Date(startAt);
    const endDate = new Date(endAt);

    return this.websitesAnalyticsService.getSessionActivity(
      websiteId,
      sessionId,
      startDate,
      endDate,
    );
  }

  @ApiOperation({ summary: '获取会话属性' })
  @Get(':websiteId/sessions/:sessionId/properties')
  async getSessionProperties(
    @Param('websiteId') websiteId: string,
    @Param('sessionId') sessionId: string,
    @CurrentUser() user?: any,
  ) {
    const shareToken = user?.shareToken;
    if (
      !(await this.websitesService.canViewWebsite(user, websiteId, shareToken))
    ) {
      throw new ForbiddenException();
    }

    return this.websitesAnalyticsService.getSessionData(websiteId, sessionId);
  }

  @ApiOperation({ summary: '获取事件数据事件列表' })
  @Get(':websiteId/event-data/events')
  @ApiQuery({ name: 'startAt', required: true, type: Number })
  @ApiQuery({ name: 'endAt', required: true, type: Number })
  @ApiQuery({ name: 'event', required: false, type: String })
  async getEventDataEvents(
    @Param('websiteId') websiteId: string,
    @Query('startAt') startAt: number,
    @Query('endAt') endAt: number,
    @Query('event') event?: string,
    @CurrentUser() user?: any,
  ) {
    const shareToken = user?.shareToken;
    if (
      !(await this.websitesService.canViewWebsite(user, websiteId, shareToken))
    ) {
      throw new ForbiddenException();
    }

    const startDate = new Date(startAt);
    const endDate = new Date(endAt);

    return this.websitesAnalyticsService.getEventDataEvents(
      websiteId,
      startDate,
      endDate,
      event,
    );
  }

  @ApiOperation({ summary: '获取事件数据统计' })
  @Get(':websiteId/event-data/stats')
  @ApiQuery({ name: 'startAt', required: true, type: Number })
  @ApiQuery({ name: 'endAt', required: true, type: Number })
  async getEventDataStats(
    @Param('websiteId') websiteId: string,
    @Query('startAt') startAt: number,
    @Query('endAt') endAt: number,
    @CurrentUser() user?: any,
  ) {
    const shareToken = user?.shareToken;
    if (
      !(await this.websitesService.canViewWebsite(user, websiteId, shareToken))
    ) {
      throw new ForbiddenException();
    }

    const startDate = new Date(startAt);
    const endDate = new Date(endAt);

    return this.websitesAnalyticsService.getEventDataStats(
      websiteId,
      startDate,
      endDate,
    );
  }

  @ApiOperation({ summary: '获取事件数据属性' })
  @Get(':websiteId/event-data/properties')
  @ApiQuery({ name: 'startAt', required: true, type: Number })
  @ApiQuery({ name: 'endAt', required: true, type: Number })
  async getEventDataProperties(
    @Param('websiteId') websiteId: string,
    @Query('startAt') startAt: number,
    @Query('endAt') endAt: number,
    @CurrentUser() user?: any,
  ) {
    const shareToken = user?.shareToken;
    if (
      !(await this.websitesService.canViewWebsite(user, websiteId, shareToken))
    ) {
      throw new ForbiddenException();
    }

    const startDate = new Date(startAt);
    const endDate = new Date(endAt);

    return this.websitesAnalyticsService.getEventDataProperties(
      websiteId,
      startDate,
      endDate,
    );
  }

  @ApiOperation({ summary: '获取事件数据值' })
  @Get(':websiteId/event-data/values')
  @ApiQuery({ name: 'startAt', required: true, type: Number })
  @ApiQuery({ name: 'endAt', required: true, type: Number })
  @ApiQuery({ name: 'event', required: false, type: String })
  @ApiQuery({ name: 'propertyName', required: true, type: String })
  async getEventDataValues(
    @Param('websiteId') websiteId: string,
    @Query('startAt') startAt: number,
    @Query('endAt') endAt: number,
    @Query('propertyName') propertyName: string,
    @Query('event') event?: string,
    @CurrentUser() user?: any,
  ) {
    const shareToken = user?.shareToken;
    if (
      !(await this.websitesService.canViewWebsite(user, websiteId, shareToken))
    ) {
      throw new ForbiddenException();
    }

    const startDate = new Date(startAt);
    const endDate = new Date(endAt);

    return this.websitesAnalyticsService.getEventDataValues(
      websiteId,
      propertyName,
      startDate,
      endDate,
      event,
    );
  }

  @ApiOperation({ summary: '获取事件数据字段' })
  @Get(':websiteId/event-data/fields')
  @ApiQuery({ name: 'startAt', required: true, type: Number })
  @ApiQuery({ name: 'endAt', required: true, type: Number })
  async getEventDataFields(
    @Param('websiteId') websiteId: string,
    @Query('startAt') startAt: number,
    @Query('endAt') endAt: number,
    @CurrentUser() user?: any,
  ) {
    const shareToken = user?.shareToken;
    if (
      !(await this.websitesService.canViewWebsite(user, websiteId, shareToken))
    ) {
      throw new ForbiddenException();
    }

    const startDate = new Date(startAt);
    const endDate = new Date(endAt);

    return this.websitesAnalyticsService.getEventDataFields(
      websiteId,
      startDate,
      endDate,
    );
  }

  @ApiOperation({ summary: '获取事件数据详情' })
  @Get(':websiteId/event-data/:eventId')
  async getEventData(
    @Param('websiteId') websiteId: string,
    @Param('eventId') eventId: string,
    @CurrentUser() user?: any,
  ) {
    const shareToken = user?.shareToken;
    if (
      !(await this.websitesService.canViewWebsite(user, websiteId, shareToken))
    ) {
      throw new ForbiddenException();
    }

    return this.websitesAnalyticsService.getEventData(websiteId, eventId);
  }

  @ApiOperation({ summary: '获取会话数据属性' })
  @Get(':websiteId/session-data/properties')
  async getSessionDataProperties(
    @Param('websiteId') websiteId: string,
    @CurrentUser() user?: any,
  ) {
    const shareToken = user?.shareToken;
    if (
      !(await this.websitesService.canViewWebsite(user, websiteId, shareToken))
    ) {
      throw new ForbiddenException();
    }

    return this.websitesAnalyticsService.getSessionDataProperties(websiteId);
  }

  @ApiOperation({ summary: '获取会话数据值' })
  @Get(':websiteId/session-data/values')
  @ApiQuery({ name: 'propertyName', required: true, type: String })
  async getSessionDataValues(
    @Param('websiteId') websiteId: string,
    @Query('propertyName') propertyName: string,
    @CurrentUser() user?: any,
  ) {
    const shareToken = user?.shareToken;
    if (
      !(await this.websitesService.canViewWebsite(user, websiteId, shareToken))
    ) {
      throw new ForbiddenException();
    }

    return this.websitesAnalyticsService.getSessionDataValues(
      websiteId,
      propertyName,
    );
  }

  @ApiOperation({ summary: '导出数据' })
  @Get(':websiteId/export')
  @ApiQuery({ name: 'startAt', required: false, type: Number })
  @ApiQuery({ name: 'endAt', required: false, type: Number })
  async export(
    @Param('websiteId') websiteId: string,
    @Query('startAt') startAt?: number,
    @Query('endAt') endAt?: number,
    @CurrentUser() user?: any,
  ) {
    const shareToken = user?.shareToken;
    if (
      !(await this.websitesService.canViewWebsite(user, websiteId, shareToken))
    ) {
      throw new ForbiddenException();
    }

    const startDate = startAt
      ? new Date(startAt)
      : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const endDate = endAt ? new Date(endAt) : new Date();

    // Get all metrics data
    const [events, pages, referrers, browsers, os, devices, countries] =
      await Promise.all([
        this.websitesAnalyticsService.getEventMetrics(
          websiteId,
          'event',
          startDate,
          endDate,
          1000,
          0,
        ),
        this.websitesAnalyticsService.getPageviewMetrics(
          websiteId,
          'path',
          startDate,
          endDate,
          1000,
          0,
        ),
        this.websitesAnalyticsService.getPageviewMetrics(
          websiteId,
          'referrer',
          startDate,
          endDate,
          1000,
          0,
        ),
        this.websitesAnalyticsService.getSessionMetrics(
          websiteId,
          'browser',
          startDate,
          endDate,
          1000,
          0,
        ),
        this.websitesAnalyticsService.getSessionMetrics(
          websiteId,
          'os',
          startDate,
          endDate,
          1000,
          0,
        ),
        this.websitesAnalyticsService.getSessionMetrics(
          websiteId,
          'device',
          startDate,
          endDate,
          1000,
          0,
        ),
        this.websitesAnalyticsService.getSessionMetrics(
          websiteId,
          'country',
          startDate,
          endDate,
          1000,
          0,
        ),
      ]);

    // Convert to CSV format (simplified - in production, use a proper CSV library)
    const toCSV = (data: any[], headers: string[]) => {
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

    // In production, use JSZip or similar library to create a zip file
    // For now, return the CSV data as JSON
    return csvData;
  }
}
