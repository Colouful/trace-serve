import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Not, Repository } from 'typeorm';
import {
  EventDictionary,
  EventDictionaryPriority,
  EventDictionaryStatus,
  EventDictionaryType,
} from '../../entities/event-dictionary.entity';
import { EventDictionaryParam } from '../../entities/event-dictionary-param.entity';
import {
  EventDictionaryAudit,
  EventDictionaryAuditAction,
} from '../../entities/event-dictionary-audit.entity';
import { CreateEventDictionaryDto } from './dto/create-event-dictionary.dto';
import { UpdateEventDictionaryDto } from './dto/update-event-dictionary.dto';
import { UpdateEventStatusDto } from './dto/update-event-status.dto';
import { CreateEventParamDto } from './dto/create-event-param.dto';

interface EventListOptions {
  page: number;
  pageSize: number;
  keyword?: string;
  status?: EventDictionaryStatus;
  eventType?: EventDictionaryType;
}

interface EventSearchOptions {
  search: string;
  limit: number;
  status?: EventDictionaryStatus;
  eventType?: EventDictionaryType;
}

interface DictionaryMappingOptions {
  status?: EventDictionaryStatus;
  updatedAfter?: Date;
}

@Injectable()
export class TrackingService {
  constructor(
    @InjectRepository(EventDictionary)
    private eventDictionaryRepository: Repository<EventDictionary>,
    @InjectRepository(EventDictionaryParam)
    private eventDictionaryParamRepository: Repository<EventDictionaryParam>,
    @InjectRepository(EventDictionaryAudit)
    private eventDictionaryAuditRepository: Repository<EventDictionaryAudit>,
  ) {}

  private normalizeKeys(eventKeys: string[], maxSize: number = 500): string[] {
    if (!Array.isArray(eventKeys)) {
      return [];
    }
    const normalized = eventKeys
      .map((item) => (typeof item === 'string' ? item.trim() : ''))
      .filter((item) => item);
    const unique = Array.from(new Set(normalized));
    return unique.slice(0, maxSize);
  }

  private async logAudit(
    websiteId: string,
    action: EventDictionaryAuditAction,
    operatorId?: string | null,
    payload?: Record<string, any>,
    eventKey?: string | null,
  ): Promise<void> {
    try {
      const record = this.eventDictionaryAuditRepository.create({
        websiteId,
        eventKey: eventKey || null,
        action,
        operatorId: operatorId || null,
        payload: payload ? JSON.stringify(payload) : null,
      });
      await this.eventDictionaryAuditRepository.save(record);
    } catch {
      // 审计失败不影响主流程
    }
  }

  async listEvents(websiteId: string, options: EventListOptions) {
    const { page, pageSize, keyword, status, eventType } = options;
    const queryBuilder =
      this.eventDictionaryRepository.createQueryBuilder('event');

    queryBuilder.where('event.website_id = :websiteId', { websiteId });

    if (keyword) {
      queryBuilder.andWhere(
        '(event.event_key LIKE :keyword OR event.zh_name LIKE :keyword OR event.en_name LIKE :keyword)',
        { keyword: `%${keyword}%` },
      );
    }

    if (status) {
      queryBuilder.andWhere('event.status = :status', { status });
    } else {
      queryBuilder.andWhere('event.status != :archived', {
        archived: EventDictionaryStatus.Archived,
      });
    }

    if (eventType) {
      queryBuilder.andWhere('event.event_type = :eventType', { eventType });
    }

    const safePage = Math.max(1, page);
    const safePageSize = Math.min(Math.max(1, pageSize), 200);
    const skip = (safePage - 1) * safePageSize;
    queryBuilder.skip(skip).take(safePageSize);
    queryBuilder.orderBy('event.updated_at', 'DESC');

    const [data, count] = await queryBuilder.getManyAndCount();

    return {
      data,
      count,
      page: safePage,
      pageSize: safePageSize,
    };
  }

  async searchEvents(websiteId: string, options: EventSearchOptions) {
    const { search, limit, status, eventType } = options;
    const keyword = search.trim();
    if (!keyword) {
      return [];
    }

    const queryBuilder =
      this.eventDictionaryRepository.createQueryBuilder('event');
    queryBuilder
      .select([
        'event.id',
        'event.websiteId',
        'event.eventKey',
        'event.zhName',
        'event.enName',
        'event.eventType',
        'event.status',
        'event.priority',
        'event.owner',
        'event.updatedAt',
      ])
      .where('event.website_id = :websiteId', { websiteId })
      .andWhere(
        '(event.event_key LIKE :keyword OR event.zh_name LIKE :keyword OR event.en_name LIKE :keyword)',
        { keyword: `%${keyword}%` },
      );

    if (status) {
      queryBuilder.andWhere('event.status = :status', { status });
    } else {
      queryBuilder.andWhere('event.status != :archived', {
        archived: EventDictionaryStatus.Archived,
      });
    }

    if (eventType) {
      queryBuilder.andWhere('event.event_type = :eventType', { eventType });
    }

    const safeLimit = Math.min(Math.max(1, limit), 50);
    queryBuilder.take(safeLimit);
    queryBuilder.orderBy('event.updated_at', 'DESC');
    return queryBuilder.getMany();
  }

  async findEventById(id: string) {
    const event = await this.eventDictionaryRepository.findOne({
      where: { id },
    });
    if (!event) {
      throw new NotFoundException('Event dictionary not found');
    }
    return event;
  }

  async findEventByKey(websiteId: string, eventKey: string) {
    const event = await this.eventDictionaryRepository.findOne({
      where: { websiteId, eventKey },
    });
    if (!event) {
      throw new NotFoundException('Event dictionary not found');
    }
    return event;
  }

  async batchFindByKeys(websiteId: string, eventKeys: string[]) {
    const keys = this.normalizeKeys(eventKeys);
    if (!keys.length) {
      return [];
    }
    return this.eventDictionaryRepository.find({
      where: {
        websiteId,
        eventKey: In(keys),
        status: Not(EventDictionaryStatus.Archived),
      },
    });
  }

  async createEvent(dto: CreateEventDictionaryDto, operatorId?: string) {
    const eventKey = dto.eventKey?.trim();
    if (!eventKey) {
      throw new BadRequestException('event_key is required');
    }

    const existing = await this.eventDictionaryRepository.findOne({
      where: { websiteId: dto.websiteId, eventKey },
    });
    if (existing) {
      throw new BadRequestException('event_key already exists');
    }

    const event = this.eventDictionaryRepository.create({
      websiteId: dto.websiteId,
      eventKey,
      zhName: dto.zhName,
      enName: dto.enName,
      description: dto.description,
      pageCode: dto.pageCode,
      moduleCode: dto.moduleCode,
      eventType: dto.eventType || EventDictionaryType.Event,
      priority: dto.priority || EventDictionaryPriority.P1,
      owner: dto.owner,
      version: dto.version || 'v1',
      status: dto.status || EventDictionaryStatus.Draft,
    });

    const saved = await this.eventDictionaryRepository.save(event);
    await this.logAudit(
      saved.websiteId,
      EventDictionaryAuditAction.CreateEvent,
      operatorId,
      dto as any,
      saved.eventKey,
    );
    return saved;
  }

  async updateEvent(
    id: string,
    dto: UpdateEventDictionaryDto,
    operatorId?: string,
  ) {
    const event = await this.findEventById(id);
    const payload = dto as any;
    const before = {
      eventKey: event.eventKey,
      zhName: event.zhName,
      enName: event.enName,
      description: event.description,
      pageCode: event.pageCode,
      moduleCode: event.moduleCode,
      eventType: event.eventType,
      priority: event.priority,
      owner: event.owner,
      version: event.version,
      status: event.status,
    };

    const originalEventKey = event.eventKey;
    const eventKey =
      dto.eventKey ??
      (typeof payload.event_key === 'string' ? payload.event_key.trim() : undefined);
    if (eventKey !== undefined && eventKey !== event.eventKey) {
      const existing = await this.eventDictionaryRepository.findOne({
        where: { websiteId: event.websiteId, eventKey },
      });
      if (existing && existing.id !== event.id) {
        throw new BadRequestException('event_key already exists');
      }
      event.eventKey = eventKey;
    }

    const zhName = dto.zhName ?? payload.zh_name;
    if (zhName !== undefined) {
      event.zhName = zhName;
    }
    const enName = dto.enName ?? payload.en_name;
    if (enName !== undefined) {
      event.enName = enName;
    }
    const description = dto.description ?? payload.description;
    if (description !== undefined) {
      event.description = description;
    }
    const pageCode = dto.pageCode ?? payload.page_code;
    if (pageCode !== undefined) {
      event.pageCode = pageCode;
    }
    const moduleCode = dto.moduleCode ?? payload.module_code;
    if (moduleCode !== undefined) {
      event.moduleCode = moduleCode;
    }
    const eventType = dto.eventType ?? payload.event_type;
    if (eventType !== undefined) {
      event.eventType = eventType;
    }
    const priority = dto.priority ?? payload.priority;
    if (priority !== undefined) {
      event.priority = priority;
    }
    const owner = dto.owner ?? payload.owner;
    if (owner !== undefined) {
      event.owner = owner;
    }
    const version = dto.version ?? payload.version;
    if (version !== undefined) {
      event.version = version;
    }
    const status = dto.status ?? payload.status;
    if (status !== undefined) {
      event.status = status;
    }

    const saved = await this.eventDictionaryRepository.save(event);
    if (eventKey !== undefined && eventKey !== originalEventKey) {
      await this.eventDictionaryParamRepository.update(
        { websiteId: saved.websiteId, eventKey: originalEventKey },
        { eventKey: saved.eventKey },
      );
    }
    await this.logAudit(
      saved.websiteId,
      EventDictionaryAuditAction.UpdateEvent,
      operatorId,
      { before, after: dto },
      saved.eventKey,
    );
    return saved;
  }

  async updateStatus(
    id: string,
    dto: UpdateEventStatusDto,
    operatorId?: string,
  ) {
    const event = await this.findEventById(id);
    event.status = dto.status;
    const saved = await this.eventDictionaryRepository.save(event);
    await this.logAudit(
      saved.websiteId,
      EventDictionaryAuditAction.UpdateStatus,
      operatorId,
      { status: dto.status },
      saved.eventKey,
    );
    return saved;
  }

  async archiveEvent(id: string, operatorId?: string) {
    const event = await this.findEventById(id);
    event.status = EventDictionaryStatus.Archived;
    const saved = await this.eventDictionaryRepository.save(event);
    await this.logAudit(
      saved.websiteId,
      EventDictionaryAuditAction.ArchiveEvent,
      operatorId,
      { status: EventDictionaryStatus.Archived },
      saved.eventKey,
    );
    return saved;
  }

  async listParams(websiteId: string, eventKey: string) {
    return this.eventDictionaryParamRepository.find({
      where: { websiteId, eventKey },
      order: { createdAt: 'ASC' },
    });
  }

  async createParam(
    eventKey: string,
    dto: CreateEventParamDto,
    operatorId?: string,
  ) {
    const event = await this.eventDictionaryRepository.findOne({
      where: {
        websiteId: dto.websiteId,
        eventKey,
        status: Not(EventDictionaryStatus.Archived),
      },
    });
    if (!event) {
      throw new NotFoundException('Event dictionary not found');
    }

    const paramKey = dto.paramKey?.trim();
    if (!paramKey) {
      throw new BadRequestException('param_key is required');
    }

    const existing = await this.eventDictionaryParamRepository.findOne({
      where: { websiteId: dto.websiteId, eventKey, paramKey },
    });
    if (existing) {
      throw new BadRequestException('param_key already exists');
    }

    const param = this.eventDictionaryParamRepository.create({
      websiteId: dto.websiteId,
      eventKey,
      paramKey,
      zhName: dto.zhName,
      enName: dto.enName,
      description: dto.description,
      paramType: dto.paramType,
      required: dto.required ?? false,
    });
    const saved = await this.eventDictionaryParamRepository.save(param);
    await this.logAudit(
      dto.websiteId,
      EventDictionaryAuditAction.CreateParam,
      operatorId,
      dto as any,
      eventKey,
    );
    return saved;
  }

  async validateKeys(websiteId: string, eventKeys: string[]) {
    const keys = this.normalizeKeys(eventKeys);
    if (!keys.length) {
      return { valid: [], invalid: [], deprecated: [] };
    }

    const events = await this.eventDictionaryRepository.find({
      where: { websiteId, eventKey: In(keys) },
    });
    const statusMap = new Map(
      events.map((event) => [event.eventKey, event.status]),
    );

    const valid: string[] = [];
    const invalid: string[] = [];
    const deprecated: string[] = [];

    for (const key of keys) {
      const status = statusMap.get(key);
      if (!status) {
        invalid.push(key);
        continue;
      }
      if (status === EventDictionaryStatus.Active) {
        valid.push(key);
        continue;
      }
      if (status === EventDictionaryStatus.Deprecated) {
        deprecated.push(key);
        continue;
      }
      invalid.push(key);
    }

    return { valid, invalid, deprecated };
  }

  async getDictionary(websiteId: string, status?: EventDictionaryStatus) {
    const queryBuilder =
      this.eventDictionaryRepository.createQueryBuilder('event');
    queryBuilder.where('event.website_id = :websiteId', { websiteId });

    if (status) {
      queryBuilder.andWhere('event.status = :status', { status });
    } else {
      queryBuilder.andWhere('event.status = :status', {
        status: EventDictionaryStatus.Active,
      });
    }

    queryBuilder.orderBy('event.event_key', 'ASC');
    return queryBuilder.getMany();
  }

  async getDictionaryMapping(
    websiteId: string,
    options: DictionaryMappingOptions,
  ) {
    const queryBuilder =
      this.eventDictionaryRepository.createQueryBuilder('event');
    queryBuilder
      .select([
        'event.eventKey',
        'event.zhName',
        'event.enName',
      ])
      .where('event.website_id = :websiteId', { websiteId });

    if (options.status) {
      queryBuilder.andWhere('event.status = :status', {
        status: options.status,
      });
    } else {
      queryBuilder.andWhere('event.status = :status', {
        status: EventDictionaryStatus.Active,
      });
    }

    if (options.updatedAfter) {
      queryBuilder.andWhere('event.updated_at > :updatedAfter', {
        updatedAfter: options.updatedAfter,
      });
    }

    queryBuilder.orderBy('event.event_key', 'ASC');
    const rows = await queryBuilder.getMany();
    return rows.map((row) => ({
      event_key: row.eventKey,
      zh_name: row.zhName,
      en_name: row.enName,
    }));
  }

  async getEventKeysByStatus(websiteId: string) {
    const rows = await this.eventDictionaryRepository
      .createQueryBuilder('event')
      .select(['event.eventKey', 'event.status'])
      .where('event.website_id = :websiteId', { websiteId })
      .andWhere('event.status IN (:...statuses)', {
        statuses: [
          EventDictionaryStatus.Active,
          EventDictionaryStatus.Deprecated,
          EventDictionaryStatus.Archived,
          EventDictionaryStatus.Draft,
        ],
      })
      .orderBy('event.event_key', 'ASC')
      .getMany();

    const activeKeys: string[] = [];
    const deprecateKeys: string[] = [];
    const archivedKeys: string[] = [];
    const draftKeys: string[] = [];

    for (const row of rows) {
      if (row.status === EventDictionaryStatus.Active) {
        activeKeys.push(row.eventKey);
      } else if (row.status === EventDictionaryStatus.Deprecated) {
        deprecateKeys.push(row.eventKey);
      } else if (row.status === EventDictionaryStatus.Archived) {
        archivedKeys.push(row.eventKey);
      } else if (row.status === EventDictionaryStatus.Draft) {
        draftKeys.push(row.eventKey);
      }
    }

    return { activeKeys, deprecateKeys, archivedKeys, draftKeys };
  }

  async getAuditLogs(
    websiteId: string,
    page: number = 1,
    pageSize: number = 20,
    action?: string,
    eventKey?: string,
  ) {
    const queryBuilder =
      this.eventDictionaryAuditRepository.createQueryBuilder('audit');
    queryBuilder.where('audit.website_id = :websiteId', { websiteId });
    if (action) {
      queryBuilder.andWhere('audit.action = :action', { action });
    }
    if (eventKey) {
      queryBuilder.andWhere('audit.event_key = :eventKey', { eventKey });
    }

    const safePage = Math.max(1, page);
    const safePageSize = Math.min(Math.max(1, pageSize), 200);
    const skip = (safePage - 1) * safePageSize;
    queryBuilder.skip(skip).take(safePageSize);
    queryBuilder.orderBy('audit.created_at', 'DESC');

    const [data, count] = await queryBuilder.getManyAndCount();
    return {
      data,
      count,
      page: safePage,
      pageSize: safePageSize,
    };
  }
}
