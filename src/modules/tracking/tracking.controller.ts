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
  BadRequestException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../../core/guard/jwt.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Public } from '../../common/public.decorator';
import { WebsitesService } from '../websites/websites.service';
import { TrackingService } from './tracking.service';
import { CreateEventDictionaryDto } from './dto/create-event-dictionary.dto';
import { UpdateEventDictionaryDto } from './dto/update-event-dictionary.dto';
import { UpdateEventStatusDto } from './dto/update-event-status.dto';
import { BatchEventDictionaryDto } from './dto/batch-event-dictionary.dto';
import { ValidateEventDictionaryDto } from './dto/validate-event-dictionary.dto';
import { CreateEventParamDto } from './dto/create-event-param.dto';
import {
  EventDictionaryStatus,
  EventDictionaryType,
} from '../../entities/event-dictionary.entity';

@ApiTags('埋点字典')
@Controller('tracking')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class TrackingController {
  constructor(
    private readonly trackingService: TrackingService,
    private readonly websitesService: WebsitesService,
  ) {}

  private normalizeWebsiteId(rawValue: any): string {
    if (rawValue === undefined || rawValue === null) {
      throw new BadRequestException('website_id is required');
    }
    const normalized = typeof rawValue === 'string' ? rawValue : String(rawValue);
    const trimmed = normalized.trim();
    if (!trimmed) {
      throw new BadRequestException('website_id is required');
    }
    return trimmed;
  }

  private async assertCanView(user: any, websiteId: string) {
    if (!(await this.websitesService.canViewWebsite(user, websiteId))) {
      throw new ForbiddenException();
    }
  }

  private async assertCanUpdate(user: any, websiteId: string) {
    if (!(await this.websitesService.canUpdateWebsite(user, websiteId))) {
      throw new ForbiddenException();
    }
  }

  private async assertCanDelete(user: any, websiteId: string) {
    if (!(await this.websitesService.canDeleteWebsite(user, websiteId))) {
      throw new ForbiddenException();
    }
  }

  private resolveEnumValue(
    value: any,
    allowed: string[],
    fieldName: string,
  ): string | undefined {
    if (value === undefined || value === null || value === '') {
      return undefined;
    }
    if (!allowed.includes(value)) {
      throw new BadRequestException(`${fieldName} is invalid`);
    }
    return value;
  }

  private parseUpdatedAfter(rawValue: any): Date | undefined {
    if (rawValue === undefined || rawValue === null || rawValue === '') {
      return undefined;
    }
    if (rawValue instanceof Date && !Number.isNaN(rawValue.getTime())) {
      return rawValue;
    }
    if (typeof rawValue === 'number') {
      const ms = rawValue < 1e12 ? rawValue * 1000 : rawValue;
      const date = new Date(ms);
      if (!Number.isNaN(date.getTime())) {
        return date;
      }
    }
    if (typeof rawValue === 'string') {
      const trimmed = rawValue.trim();
      if (!trimmed) {
        return undefined;
      }
      if (/^\d+$/.test(trimmed)) {
        const numeric = Number(trimmed);
        const ms = numeric < 1e12 ? numeric * 1000 : numeric;
        const date = new Date(ms);
        if (!Number.isNaN(date.getTime())) {
          return date;
        }
      }
      const date = new Date(trimmed);
      if (!Number.isNaN(date.getTime())) {
        return date;
      }
    }
    throw new BadRequestException('updated_after is invalid');
  }

  @ApiOperation({ summary: '按 website_id 获取埋点列表' })
  @Get('events')
  @ApiQuery({ name: 'website_id', required: true, type: String })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'page_size', required: false, type: Number })
  @ApiQuery({ name: 'keyword', required: false, type: String })
  @ApiQuery({ name: 'status', required: false, type: String })
  @ApiQuery({ name: 'event_type', required: false, type: String })
  async list(
    @Query() query: Record<string, any>,
    @CurrentUser() user?: any,
  ) {
    const websiteId = this.normalizeWebsiteId(
      query.website_id || query.websiteId,
    );
    await this.assertCanView(user, websiteId);

    const page = query.page ? Number(query.page) : 1;
    const pageSize = query.page_size ? Number(query.page_size) : 20;

    const status = this.resolveEnumValue(
      query.status,
      Object.values(EventDictionaryStatus),
      'status',
    ) as EventDictionaryStatus | undefined;
    const eventType = this.resolveEnumValue(
      query.event_type,
      Object.values(EventDictionaryType),
      'event_type',
    ) as EventDictionaryType | undefined;

    return this.trackingService.listEvents(websiteId, {
      page,
      pageSize,
      keyword: query.keyword,
      status,
      eventType,
    });
  }

  @ApiOperation({ summary: '模糊搜索埋点' })
  @Get('events/search')
  @ApiQuery({ name: 'website_id', required: true, type: String })
  @ApiQuery({ name: 'search', required: true, type: String })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'status', required: false, type: String })
  @ApiQuery({ name: 'event_type', required: false, type: String })
  async search(
    @Query() query: Record<string, any>,
    @CurrentUser() user?: any,
  ) {
    const websiteId = this.normalizeWebsiteId(
      query.website_id || query.websiteId,
    );
    const search = typeof query.search === 'string' ? query.search.trim() : '';
    if (!search) {
      throw new BadRequestException('search is required');
    }
    await this.assertCanView(user, websiteId);

    const status = this.resolveEnumValue(
      query.status,
      Object.values(EventDictionaryStatus),
      'status',
    ) as EventDictionaryStatus | undefined;
    const eventType = this.resolveEnumValue(
      query.event_type,
      Object.values(EventDictionaryType),
      'event_type',
    ) as EventDictionaryType | undefined;
    const limit = query.limit ? Number(query.limit) : 20;

    return this.trackingService.searchEvents(websiteId, {
      search,
      limit,
      status,
      eventType,
    });
  }

  @ApiOperation({ summary: '根据 website_id + event_key 查询' })
  @Get('events/by-key')
  @ApiQuery({ name: 'website_id', required: true, type: String })
  @ApiQuery({ name: 'event_key', required: true, type: String })
  async getByKey(
    @Query() query: Record<string, any>,
    @CurrentUser() user?: any,
  ) {
    const websiteId = this.normalizeWebsiteId(
      query.website_id || query.websiteId,
    );
    const eventKey = query.event_key || query.eventKey;
    if (!eventKey || typeof eventKey !== 'string') {
      throw new BadRequestException('event_key is required');
    }
    await this.assertCanView(user, websiteId);
    return this.trackingService.findEventByKey(websiteId, eventKey.trim());
  }

  @ApiOperation({ summary: '批量 key 查询（SDK / BI）' })
  @Post('events/batch')
  async batchQuery(
    @Body() dto: BatchEventDictionaryDto,
    @CurrentUser() user?: any,
  ) {
    const websiteId = this.normalizeWebsiteId(dto.websiteId);
    await this.assertCanView(user, websiteId);
    return this.trackingService.batchFindByKeys(websiteId, dto.eventKeys);
  }

  @ApiOperation({ summary: '根据 id 查询埋点信息' })
  @Get('events/:id')
  async getById(@Param('id') id: string, @CurrentUser() user?: any) {
    const event = await this.trackingService.findEventById(id);
    await this.assertCanView(user, event.websiteId);
    return event;
  }

  @ApiOperation({ summary: '新增埋点事件' })
  @Post('events')
  async create(
    @Body() dto: CreateEventDictionaryDto,
    @CurrentUser() user?: any,
  ) {
    const websiteId = this.normalizeWebsiteId(dto.websiteId);
    await this.assertCanUpdate(user, websiteId);
    return this.trackingService.createEvent(dto, user?.userId);
  }

  @ApiOperation({ summary: '修改埋点事件（允许修改 event_key）' })
  @Put('events/:id')
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateEventDictionaryDto,
    @CurrentUser() user?: any,
  ) {
    const event = await this.trackingService.findEventById(id);
    await this.assertCanUpdate(user, event.websiteId);
    return this.trackingService.updateEvent(id, dto, user?.userId);
  }

  @ApiOperation({ summary: '软删除埋点事件' })
  @Delete('events/:id')
  async remove(@Param('id') id: string, @CurrentUser() user?: any) {
    const event = await this.trackingService.findEventById(id);
    await this.assertCanDelete(user, event.websiteId);
    await this.trackingService.archiveEvent(id, user?.userId);
    return { success: true };
  }

  @ApiOperation({ summary: '生命周期状态变更' })
  @Post('events/:id/status')
  async updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateEventStatusDto,
    @CurrentUser() user?: any,
  ) {
    const event = await this.trackingService.findEventById(id);
    await this.assertCanUpdate(user, event.websiteId);
    return this.trackingService.updateStatus(id, dto, user?.userId);
  }

  @ApiOperation({ summary: '停用埋点事件（deprecated）' })
  @Post('events/:id/disable')
  async disable(@Param('id') id: string, @CurrentUser() user?: any) {
    const event = await this.trackingService.findEventById(id);
    await this.assertCanUpdate(user, event.websiteId);
    return this.trackingService.updateStatus(
      id,
      { status: EventDictionaryStatus.Deprecated },
      user?.userId,
    );
  }

  @ApiOperation({ summary: '启用埋点事件（active）' })
  @Post('events/:id/enable')
  async enable(@Param('id') id: string, @CurrentUser() user?: any) {
    const event = await this.trackingService.findEventById(id);
    await this.assertCanUpdate(user, event.websiteId);
    return this.trackingService.updateStatus(
      id,
      { status: EventDictionaryStatus.Active },
      user?.userId,
    );
  }

  @ApiOperation({ summary: '查询埋点参数字典' })
  @Get('events/:eventKey/params')
  @ApiQuery({ name: 'website_id', required: true, type: String })
  async listParams(
    @Param('eventKey') eventKey: string,
    @Query() query: Record<string, any>,
    @CurrentUser() user?: any,
  ) {
    const websiteId = this.normalizeWebsiteId(
      query.website_id || query.websiteId,
    );
    const normalizedEventKey = eventKey?.trim();
    if (!normalizedEventKey) {
      throw new BadRequestException('event_key is required');
    }
    await this.assertCanView(user, websiteId);
    return this.trackingService.listParams(websiteId, normalizedEventKey);
  }

  @ApiOperation({ summary: '新增埋点参数' })
  @Post('events/:eventKey/params')
  async createParam(
    @Param('eventKey') eventKey: string,
    @Body() dto: CreateEventParamDto,
    @CurrentUser() user?: any,
  ) {
    const websiteId = this.normalizeWebsiteId(dto.websiteId);
    const normalizedEventKey = eventKey?.trim();
    if (!normalizedEventKey) {
      throw new BadRequestException('event_key is required');
    }
    await this.assertCanUpdate(user, websiteId);
    return this.trackingService.createParam(
      normalizedEventKey,
      dto,
      user?.userId,
    );
  }

  @ApiOperation({ summary: 'Key 校验（CI / SDK 用）' })
  @Post('validate')
  async validate(@Body() dto: ValidateEventDictionaryDto, @CurrentUser() user?: any) {
    const websiteId = this.normalizeWebsiteId(dto.websiteId);
    await this.assertCanView(user, websiteId);
    return this.trackingService.validateKeys(websiteId, dto.eventKeys);
  }

  @ApiOperation({ summary: '字典全量同步' })
  @Get('dict')
  @ApiQuery({ name: 'website_id', required: true, type: String })
  @ApiQuery({ name: 'status', required: false, type: String })
  async getDictionary(
    @Query() query: Record<string, any>,
    @CurrentUser() user?: any,
  ) {
    const websiteId = this.normalizeWebsiteId(
      query.website_id || query.websiteId,
    );
    await this.assertCanView(user, websiteId);
    const status = this.resolveEnumValue(
      query.status,
      Object.values(EventDictionaryStatus),
      'status',
    ) as EventDictionaryStatus | undefined;
    return this.trackingService.getDictionary(websiteId, status);
  }

  @ApiOperation({ summary: '获取埋点映射（按 website_id）' })
  @Get('dict/events')
  @ApiQuery({ name: 'website_id', required: true, type: String })
  @ApiQuery({ name: 'status', required: false, type: String })
  @ApiQuery({ name: 'updated_after', required: false, type: String })
  async getDictionaryMapping(
    @Query() query: Record<string, any>,
    @CurrentUser() user?: any,
  ) {
    const websiteId = this.normalizeWebsiteId(
      query.website_id || query.websiteId,
    );
    await this.assertCanView(user, websiteId);

    const status = this.resolveEnumValue(
      query.status,
      [EventDictionaryStatus.Active, EventDictionaryStatus.Deprecated],
      'status',
    ) as EventDictionaryStatus | undefined;
    const updatedAfter = this.parseUpdatedAfter(query.updated_after);

    return this.trackingService.getDictionaryMapping(websiteId, {
      status,
      updatedAfter,
    });
  }

  @ApiOperation({ summary: '获取生效埋点 Key 列表' })
  @Public()
  @Get('dict/keys')
  @ApiQuery({ name: 'website_id', required: true, type: String })
  async getActiveKeys(
    @Query() query: Record<string, any>,
    @CurrentUser() user?: any,
  ) {
    const websiteId = this.normalizeWebsiteId(
      query.website_id || query.websiteId,
    );
    return this.trackingService.getEventKeysByStatus(websiteId);
  }


  @ApiOperation({ summary: '审计日志' })
  @Get('audit')
  @ApiQuery({ name: 'website_id', required: true, type: String })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'page_size', required: false, type: Number })
  @ApiQuery({ name: 'action', required: false, type: String })
  @ApiQuery({ name: 'event_key', required: false, type: String })
  async audit(
    @Query() query: Record<string, any>,
    @CurrentUser() user?: any,
  ) {
    const websiteId = this.normalizeWebsiteId(
      query.website_id || query.websiteId,
    );
    await this.assertCanView(user, websiteId);
    const page = query.page ? Number(query.page) : 1;
    const pageSize = query.page_size ? Number(query.page_size) : 20;
    return this.trackingService.getAuditLogs(
      websiteId,
      page,
      pageSize,
      query.action,
      query.event_key,
    );
  }
}
