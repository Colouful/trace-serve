import { Repository } from 'typeorm';
import { EventDictionary, EventDictionaryStatus, EventDictionaryType } from '../../entities/event-dictionary.entity';
import { EventDictionaryParam } from '../../entities/event-dictionary-param.entity';
import { EventDictionaryAudit } from '../../entities/event-dictionary-audit.entity';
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
export declare class TrackingService {
    private eventDictionaryRepository;
    private eventDictionaryParamRepository;
    private eventDictionaryAuditRepository;
    constructor(eventDictionaryRepository: Repository<EventDictionary>, eventDictionaryParamRepository: Repository<EventDictionaryParam>, eventDictionaryAuditRepository: Repository<EventDictionaryAudit>);
    private normalizeKeys;
    private logAudit;
    listEvents(websiteId: string, options: EventListOptions): Promise<{
        data: EventDictionary[];
        count: number;
        page: number;
        pageSize: number;
    }>;
    searchEvents(websiteId: string, options: EventSearchOptions): Promise<EventDictionary[]>;
    findEventById(id: string): Promise<EventDictionary>;
    findEventByKey(websiteId: string, eventKey: string): Promise<EventDictionary>;
    batchFindByKeys(websiteId: string, eventKeys: string[]): Promise<EventDictionary[]>;
    createEvent(dto: CreateEventDictionaryDto, operatorId?: string): Promise<EventDictionary>;
    updateEvent(id: string, dto: UpdateEventDictionaryDto, operatorId?: string): Promise<EventDictionary>;
    updateStatus(id: string, dto: UpdateEventStatusDto, operatorId?: string): Promise<EventDictionary>;
    archiveEvent(id: string, operatorId?: string): Promise<EventDictionary>;
    listParams(websiteId: string, eventKey: string): Promise<EventDictionaryParam[]>;
    createParam(eventKey: string, dto: CreateEventParamDto, operatorId?: string): Promise<EventDictionaryParam>;
    validateKeys(websiteId: string, eventKeys: string[]): Promise<{
        valid: string[];
        invalid: string[];
        deprecated: string[];
    }>;
    getDictionary(websiteId: string, status?: EventDictionaryStatus): Promise<EventDictionary[]>;
    getDictionaryMapping(websiteId: string, options: DictionaryMappingOptions): Promise<{
        event_key: string;
        zh_name: string;
        en_name: string;
    }[]>;
    getEventKeysByStatus(websiteId: string): Promise<{
        activeKeys: string[];
        deprecateKeys: string[];
        archivedKeys: string[];
        draftKeys: string[];
    }>;
    getAuditLogs(websiteId: string, page?: number, pageSize?: number, action?: string, eventKey?: string): Promise<{
        data: EventDictionaryAudit[];
        count: number;
        page: number;
        pageSize: number;
    }>;
}
export {};
