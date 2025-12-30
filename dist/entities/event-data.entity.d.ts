import { Website } from './website.entity';
import { WebsiteEvent } from './website-event.entity';
export declare class EventData {
    id: string;
    websiteId: string;
    websiteEventId: string;
    dataKey: string;
    stringValue?: string;
    numberValue?: number;
    dateValue?: Date;
    dataType: number;
    createdAt?: Date;
    website: Website;
    websiteEvent: WebsiteEvent;
}
