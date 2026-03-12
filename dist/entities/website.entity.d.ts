import { User } from './user.entity';
import { Team } from './team.entity';
import { EventData } from './event-data.entity';
import { Report } from './report.entity';
import { Revenue } from './revenue.entity';
import { Segment } from './segment.entity';
import { SessionData } from './session-data.entity';
export declare class Website {
    id: string;
    name: string;
    domain?: string;
    shareId?: string;
    resetAt?: Date;
    userId?: string;
    teamId?: string;
    createdBy?: string;
    createdAt?: Date;
    updatedAt?: Date;
    deletedAt?: Date;
    user?: User;
    createUser?: User;
    team?: Team;
    eventData: EventData[];
    reports: Report[];
    revenue: Revenue[];
    segments: Segment[];
    sessionData: SessionData[];
}
