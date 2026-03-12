import { WebsitesService } from '../websites/websites.service';
import { TrackingService } from './tracking.service';
import { CreateEventDictionaryDto } from './dto/create-event-dictionary.dto';
import { UpdateEventDictionaryDto } from './dto/update-event-dictionary.dto';
import { UpdateEventStatusDto } from './dto/update-event-status.dto';
import { BatchEventDictionaryDto } from './dto/batch-event-dictionary.dto';
import { ValidateEventDictionaryDto } from './dto/validate-event-dictionary.dto';
import { CreateEventParamDto } from './dto/create-event-param.dto';
export declare class TrackingController {
    private readonly trackingService;
    private readonly websitesService;
    constructor(trackingService: TrackingService, websitesService: WebsitesService);
    private normalizeWebsiteId;
    private assertCanView;
    private assertCanUpdate;
    private assertCanDelete;
    private resolveEnumValue;
    private parseUpdatedAfter;
    list(query: Record<string, any>, user?: any): Promise<{
        data: import("../../entities/event-dictionary.entity").EventDictionary[];
        count: number;
        page: number;
        pageSize: number;
    }>;
    search(query: Record<string, any>, user?: any): Promise<import("../../entities/event-dictionary.entity").EventDictionary[]>;
    getByKey(query: Record<string, any>, user?: any): Promise<import("../../entities/event-dictionary.entity").EventDictionary>;
    batchQuery(dto: BatchEventDictionaryDto, user?: any): Promise<import("../../entities/event-dictionary.entity").EventDictionary[]>;
    getById(id: string, user?: any): Promise<import("../../entities/event-dictionary.entity").EventDictionary>;
    create(dto: CreateEventDictionaryDto, user?: any): Promise<import("../../entities/event-dictionary.entity").EventDictionary>;
    update(id: string, dto: UpdateEventDictionaryDto, user?: any): Promise<import("../../entities/event-dictionary.entity").EventDictionary>;
    remove(id: string, user?: any): Promise<{
        success: boolean;
    }>;
    updateStatus(id: string, dto: UpdateEventStatusDto, user?: any): Promise<import("../../entities/event-dictionary.entity").EventDictionary>;
    disable(id: string, user?: any): Promise<import("../../entities/event-dictionary.entity").EventDictionary>;
    enable(id: string, user?: any): Promise<import("../../entities/event-dictionary.entity").EventDictionary>;
    listParams(eventKey: string, query: Record<string, any>, user?: any): Promise<import("../../entities").EventDictionaryParam[]>;
    createParam(eventKey: string, dto: CreateEventParamDto, user?: any): Promise<import("../../entities").EventDictionaryParam>;
    validate(dto: ValidateEventDictionaryDto, user?: any): Promise<{
        valid: string[];
        invalid: string[];
        deprecated: string[];
    }>;
    getDictionary(query: Record<string, any>, user?: any): Promise<import("../../entities/event-dictionary.entity").EventDictionary[]>;
    getDictionaryMapping(query: Record<string, any>, user?: any): Promise<{
        event_key: string;
        zh_name: string;
        en_name: string;
    }[]>;
    getActiveKeys(query: Record<string, any>, user?: any): Promise<{
        activeKeys: string[];
        deprecateKeys: string[];
        archivedKeys: string[];
        draftKeys: string[];
    }>;
    audit(query: Record<string, any>, user?: any): Promise<{
        data: import("../../entities").EventDictionaryAudit[];
        count: number;
        page: number;
        pageSize: number;
    }>;
}
