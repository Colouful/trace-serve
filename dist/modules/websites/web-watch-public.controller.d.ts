import type { Repository } from 'typeorm';
import { WebsitesStatsService } from './websites-stats.service';
import { WebsitesAnalyticsService } from './websites-analytics.service';
import { Segment } from '../../entities/segment.entity';
export declare class WebWatchPublicController {
    private readonly websitesStatsService;
    private readonly websitesAnalyticsService;
    private readonly segmentRepository;
    constructor(websitesStatsService: WebsitesStatsService, websitesAnalyticsService: WebsitesAnalyticsService, segmentRepository: Repository<Segment>);
    private buildSegmentFilters;
    private resolveFilters;
    private parseDataKind;
    getPublicWebWatch(websiteId: string, dataParam: string, startAt?: number, endAt?: number, page?: number, pageSize?: number, search?: string, eventType?: number, userName?: string, tenantName?: string, userNameAlias?: string, tenantNameAlias?: string, query?: Record<string, any>): Promise<{
        data: any[];
        count: number;
        page: number;
        pageSize: number;
    } | {
        comparison: {
            pageviews: any;
            visitors: number;
            visits: number;
            bounces: number;
            totaltime: any;
        };
        pageviews: any;
        visitors: number;
        visits: number;
        bounces: number;
        totaltime: any;
    }>;
}
