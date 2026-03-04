import { Repository } from 'typeorm';
import { WebsiteEvent } from '../../entities/website-event.entity';
import { Session } from '../../entities/session.entity';
export declare class WebsitesStatsService {
    private websiteEventRepository;
    private sessionRepository;
    constructor(websiteEventRepository: Repository<WebsiteEvent>, sessionRepository: Repository<Session>);
    private normalizeFilters;
    private parseFilterValue;
    private hasSessionFilters;
    private applyFiltersToQueryBuilder;
    getWebsiteStats(websiteId: string, startDate: Date, endDate: Date, filters?: Record<string, any>): Promise<{
        pageviews: any;
        visitors: number;
        visits: number;
        bounces: number;
        totaltime: any;
    }>;
    getWebsiteDateRange(websiteId: string): Promise<any>;
}
