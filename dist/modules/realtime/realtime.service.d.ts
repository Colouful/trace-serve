import { Repository } from 'typeorm';
import { WebsiteEvent } from '../../entities/website-event.entity';
import { Session } from '../../entities/session.entity';
export declare class RealtimeService {
    private websiteEventRepository;
    private sessionRepository;
    constructor(websiteEventRepository: Repository<WebsiteEvent>, sessionRepository: Repository<Session>);
    getRealtimeData(websiteId: string, startDate?: Date, endDate?: Date): Promise<{
        countries: Record<string, number>;
        urls: Record<string, number>;
        referrers: Record<string, number>;
        events: any[];
        series: {
            views: {
                x: any;
                y: number;
            }[];
            visitors: {
                x: any;
                y: number;
            }[];
        };
        totals: {
            views: any;
            visitors: any;
            events: number;
            countries: number;
        };
        timestamp: number;
    }>;
}
