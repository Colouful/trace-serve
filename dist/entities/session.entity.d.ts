import { WebsiteEvent } from './website-event.entity';
import { SessionData } from './session-data.entity';
import { Revenue } from './revenue.entity';
export declare class Session {
    id: string;
    websiteId: string;
    browser?: string;
    os?: string;
    device?: string;
    screen?: string;
    language?: string;
    country?: string;
    region?: string;
    city?: string;
    distinctId?: string;
    createdAt?: Date;
    websiteEvents: WebsiteEvent[];
    sessionData: SessionData[];
    revenue: Revenue[];
}
