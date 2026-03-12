import { Website } from './website.entity';
import { Session } from './session.entity';
export declare class Revenue {
    id: string;
    websiteId: string;
    sessionId: string;
    eventId: string;
    eventName: string;
    currency: string;
    revenue?: number;
    createdAt?: Date;
    website: Website;
    session: Session;
}
