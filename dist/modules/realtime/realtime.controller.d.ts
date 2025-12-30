import { WebsitesService } from '../websites/websites.service';
import { RealtimeService } from './realtime.service';
export declare class RealtimeController {
    private readonly realtimeService;
    private readonly websitesService;
    constructor(realtimeService: RealtimeService, websitesService: WebsitesService);
    getRealtimeData(websiteId: string, startAt?: number, endAt?: number, user?: any): Promise<{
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
