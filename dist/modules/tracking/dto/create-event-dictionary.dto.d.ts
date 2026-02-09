import { EventDictionaryPriority, EventDictionaryStatus, EventDictionaryType } from '../../../entities/event-dictionary.entity';
export declare class CreateEventDictionaryDto {
    websiteId: string;
    eventKey: string;
    zhName: string;
    enName?: string;
    description?: string;
    pageCode?: string;
    moduleCode?: string;
    eventType: EventDictionaryType;
    priority?: EventDictionaryPriority;
    owner?: string;
    version?: string;
    status?: EventDictionaryStatus;
}
