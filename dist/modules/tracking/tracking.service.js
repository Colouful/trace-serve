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
exports.TrackingService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const event_dictionary_entity_1 = require("../../entities/event-dictionary.entity");
const event_dictionary_param_entity_1 = require("../../entities/event-dictionary-param.entity");
const event_dictionary_audit_entity_1 = require("../../entities/event-dictionary-audit.entity");
let TrackingService = class TrackingService {
    constructor(eventDictionaryRepository, eventDictionaryParamRepository, eventDictionaryAuditRepository) {
        this.eventDictionaryRepository = eventDictionaryRepository;
        this.eventDictionaryParamRepository = eventDictionaryParamRepository;
        this.eventDictionaryAuditRepository = eventDictionaryAuditRepository;
    }
    normalizeKeys(eventKeys, maxSize = 500) {
        if (!Array.isArray(eventKeys)) {
            return [];
        }
        const normalized = eventKeys
            .map((item) => (typeof item === 'string' ? item.trim() : ''))
            .filter((item) => item);
        const unique = Array.from(new Set(normalized));
        return unique.slice(0, maxSize);
    }
    async logAudit(websiteId, action, operatorId, payload, eventKey) {
        try {
            const record = this.eventDictionaryAuditRepository.create({
                websiteId,
                eventKey: eventKey || null,
                action,
                operatorId: operatorId || null,
                payload: payload ? JSON.stringify(payload) : null,
            });
            await this.eventDictionaryAuditRepository.save(record);
        }
        catch {
        }
    }
    async listEvents(websiteId, options) {
        const { page, pageSize, keyword, status, eventType } = options;
        const queryBuilder = this.eventDictionaryRepository.createQueryBuilder('event');
        queryBuilder.where('event.website_id = :websiteId', { websiteId });
        if (keyword) {
            queryBuilder.andWhere('(event.event_key LIKE :keyword OR event.zh_name LIKE :keyword OR event.en_name LIKE :keyword)', { keyword: `%${keyword}%` });
        }
        if (status) {
            queryBuilder.andWhere('event.status = :status', { status });
        }
        else {
            queryBuilder.andWhere('event.status != :archived', {
                archived: event_dictionary_entity_1.EventDictionaryStatus.Archived,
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
    async searchEvents(websiteId, options) {
        const { search, limit, status, eventType } = options;
        const keyword = search.trim();
        if (!keyword) {
            return [];
        }
        const queryBuilder = this.eventDictionaryRepository.createQueryBuilder('event');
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
            .andWhere('(event.event_key LIKE :keyword OR event.zh_name LIKE :keyword OR event.en_name LIKE :keyword)', { keyword: `%${keyword}%` });
        if (status) {
            queryBuilder.andWhere('event.status = :status', { status });
        }
        else {
            queryBuilder.andWhere('event.status != :archived', {
                archived: event_dictionary_entity_1.EventDictionaryStatus.Archived,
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
    async findEventById(id) {
        const event = await this.eventDictionaryRepository.findOne({
            where: { id },
        });
        if (!event) {
            throw new common_1.NotFoundException('Event dictionary not found');
        }
        return event;
    }
    async findEventByKey(websiteId, eventKey) {
        const event = await this.eventDictionaryRepository.findOne({
            where: { websiteId, eventKey },
        });
        if (!event) {
            throw new common_1.NotFoundException('Event dictionary not found');
        }
        return event;
    }
    async batchFindByKeys(websiteId, eventKeys) {
        const keys = this.normalizeKeys(eventKeys);
        if (!keys.length) {
            return [];
        }
        return this.eventDictionaryRepository.find({
            where: {
                websiteId,
                eventKey: (0, typeorm_2.In)(keys),
                status: (0, typeorm_2.Not)(event_dictionary_entity_1.EventDictionaryStatus.Archived),
            },
        });
    }
    async createEvent(dto, operatorId) {
        const eventKey = dto.eventKey?.trim();
        if (!eventKey) {
            throw new common_1.BadRequestException('event_key is required');
        }
        const existing = await this.eventDictionaryRepository.findOne({
            where: { websiteId: dto.websiteId, eventKey },
        });
        if (existing) {
            throw new common_1.BadRequestException('event_key already exists');
        }
        const event = this.eventDictionaryRepository.create({
            websiteId: dto.websiteId,
            eventKey,
            zhName: dto.zhName,
            enName: dto.enName,
            description: dto.description,
            pageCode: dto.pageCode,
            moduleCode: dto.moduleCode,
            eventType: dto.eventType || event_dictionary_entity_1.EventDictionaryType.Event,
            priority: dto.priority || event_dictionary_entity_1.EventDictionaryPriority.P1,
            owner: dto.owner,
            version: dto.version || 'v1',
            status: dto.status || event_dictionary_entity_1.EventDictionaryStatus.Draft,
        });
        const saved = await this.eventDictionaryRepository.save(event);
        await this.logAudit(saved.websiteId, event_dictionary_audit_entity_1.EventDictionaryAuditAction.CreateEvent, operatorId, dto, saved.eventKey);
        return saved;
    }
    async updateEvent(id, dto, operatorId) {
        const event = await this.findEventById(id);
        const payload = dto;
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
        const eventKey = dto.eventKey ??
            (typeof payload.event_key === 'string' ? payload.event_key.trim() : undefined);
        if (eventKey !== undefined && eventKey !== event.eventKey) {
            const existing = await this.eventDictionaryRepository.findOne({
                where: { websiteId: event.websiteId, eventKey },
            });
            if (existing && existing.id !== event.id) {
                throw new common_1.BadRequestException('event_key already exists');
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
            await this.eventDictionaryParamRepository.update({ websiteId: saved.websiteId, eventKey: originalEventKey }, { eventKey: saved.eventKey });
        }
        await this.logAudit(saved.websiteId, event_dictionary_audit_entity_1.EventDictionaryAuditAction.UpdateEvent, operatorId, { before, after: dto }, saved.eventKey);
        return saved;
    }
    async updateStatus(id, dto, operatorId) {
        const event = await this.findEventById(id);
        event.status = dto.status;
        const saved = await this.eventDictionaryRepository.save(event);
        await this.logAudit(saved.websiteId, event_dictionary_audit_entity_1.EventDictionaryAuditAction.UpdateStatus, operatorId, { status: dto.status }, saved.eventKey);
        return saved;
    }
    async archiveEvent(id, operatorId) {
        const event = await this.findEventById(id);
        event.status = event_dictionary_entity_1.EventDictionaryStatus.Archived;
        const saved = await this.eventDictionaryRepository.save(event);
        await this.logAudit(saved.websiteId, event_dictionary_audit_entity_1.EventDictionaryAuditAction.ArchiveEvent, operatorId, { status: event_dictionary_entity_1.EventDictionaryStatus.Archived }, saved.eventKey);
        return saved;
    }
    async listParams(websiteId, eventKey) {
        return this.eventDictionaryParamRepository.find({
            where: { websiteId, eventKey },
            order: { createdAt: 'ASC' },
        });
    }
    async createParam(eventKey, dto, operatorId) {
        const event = await this.eventDictionaryRepository.findOne({
            where: {
                websiteId: dto.websiteId,
                eventKey,
                status: (0, typeorm_2.Not)(event_dictionary_entity_1.EventDictionaryStatus.Archived),
            },
        });
        if (!event) {
            throw new common_1.NotFoundException('Event dictionary not found');
        }
        const paramKey = dto.paramKey?.trim();
        if (!paramKey) {
            throw new common_1.BadRequestException('param_key is required');
        }
        const existing = await this.eventDictionaryParamRepository.findOne({
            where: { websiteId: dto.websiteId, eventKey, paramKey },
        });
        if (existing) {
            throw new common_1.BadRequestException('param_key already exists');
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
        await this.logAudit(dto.websiteId, event_dictionary_audit_entity_1.EventDictionaryAuditAction.CreateParam, operatorId, dto, eventKey);
        return saved;
    }
    async validateKeys(websiteId, eventKeys) {
        const keys = this.normalizeKeys(eventKeys);
        if (!keys.length) {
            return { valid: [], invalid: [], deprecated: [] };
        }
        const events = await this.eventDictionaryRepository.find({
            where: { websiteId, eventKey: (0, typeorm_2.In)(keys) },
        });
        const statusMap = new Map(events.map((event) => [event.eventKey, event.status]));
        const valid = [];
        const invalid = [];
        const deprecated = [];
        for (const key of keys) {
            const status = statusMap.get(key);
            if (!status) {
                invalid.push(key);
                continue;
            }
            if (status === event_dictionary_entity_1.EventDictionaryStatus.Active) {
                valid.push(key);
                continue;
            }
            if (status === event_dictionary_entity_1.EventDictionaryStatus.Deprecated) {
                deprecated.push(key);
                continue;
            }
            invalid.push(key);
        }
        return { valid, invalid, deprecated };
    }
    async getDictionary(websiteId, status) {
        const queryBuilder = this.eventDictionaryRepository.createQueryBuilder('event');
        queryBuilder.where('event.website_id = :websiteId', { websiteId });
        if (status) {
            queryBuilder.andWhere('event.status = :status', { status });
        }
        else {
            queryBuilder.andWhere('event.status = :status', {
                status: event_dictionary_entity_1.EventDictionaryStatus.Active,
            });
        }
        queryBuilder.orderBy('event.event_key', 'ASC');
        return queryBuilder.getMany();
    }
    async getDictionaryMapping(websiteId, options) {
        const queryBuilder = this.eventDictionaryRepository.createQueryBuilder('event');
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
        }
        else {
            queryBuilder.andWhere('event.status = :status', {
                status: event_dictionary_entity_1.EventDictionaryStatus.Active,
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
    async getEventKeysByStatus(websiteId) {
        const rows = await this.eventDictionaryRepository
            .createQueryBuilder('event')
            .select(['event.eventKey', 'event.status'])
            .where('event.website_id = :websiteId', { websiteId })
            .andWhere('event.status IN (:...statuses)', {
            statuses: [
                event_dictionary_entity_1.EventDictionaryStatus.Active,
                event_dictionary_entity_1.EventDictionaryStatus.Deprecated,
                event_dictionary_entity_1.EventDictionaryStatus.Archived,
                event_dictionary_entity_1.EventDictionaryStatus.Draft,
            ],
        })
            .orderBy('event.event_key', 'ASC')
            .getMany();
        const activeKeys = [];
        const deprecateKeys = [];
        const archivedKeys = [];
        const draftKeys = [];
        for (const row of rows) {
            if (row.status === event_dictionary_entity_1.EventDictionaryStatus.Active) {
                activeKeys.push(row.eventKey);
            }
            else if (row.status === event_dictionary_entity_1.EventDictionaryStatus.Deprecated) {
                deprecateKeys.push(row.eventKey);
            }
            else if (row.status === event_dictionary_entity_1.EventDictionaryStatus.Archived) {
                archivedKeys.push(row.eventKey);
            }
            else if (row.status === event_dictionary_entity_1.EventDictionaryStatus.Draft) {
                draftKeys.push(row.eventKey);
            }
        }
        return { activeKeys, deprecateKeys, archivedKeys, draftKeys };
    }
    async getAuditLogs(websiteId, page = 1, pageSize = 20, action, eventKey) {
        const queryBuilder = this.eventDictionaryAuditRepository.createQueryBuilder('audit');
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
};
exports.TrackingService = TrackingService;
exports.TrackingService = TrackingService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(event_dictionary_entity_1.EventDictionary)),
    __param(1, (0, typeorm_1.InjectRepository)(event_dictionary_param_entity_1.EventDictionaryParam)),
    __param(2, (0, typeorm_1.InjectRepository)(event_dictionary_audit_entity_1.EventDictionaryAudit)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], TrackingService);
//# sourceMappingURL=tracking.service.js.map