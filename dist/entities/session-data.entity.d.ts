import { Website } from './website.entity';
import { Session } from './session.entity';
export declare class SessionData {
    id: string;
    websiteId: string;
    sessionId: string;
    dataKey: string;
    stringValue?: string;
    numberValue?: number;
    dateValue?: Date;
    dataType: number;
    distinctId?: string;
    createdAt?: Date;
    website: Website;
    session: Session;
}
