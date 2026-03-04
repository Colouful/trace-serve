import type { Repository } from 'typeorm';
import { WebsitesService } from './websites.service';
import { WebsitesStatsService } from './websites-stats.service';
import { WebsitesAnalyticsService } from './websites-analytics.service';
import { CreateWebsiteDto } from './dto/create-website.dto';
import { UpdateWebsiteDto } from './dto/update-website.dto';
import { TransferWebsiteDto } from './dto/transfer-website.dto';
import { Segment } from '../../entities/segment.entity';
export declare class WebsitesController {
    private readonly websitesService;
    private readonly websitesStatsService;
    private readonly websitesAnalyticsService;
    private readonly segmentRepository;
    constructor(websitesService: WebsitesService, websitesStatsService: WebsitesStatsService, websitesAnalyticsService: WebsitesAnalyticsService, segmentRepository: Repository<Segment>);
    private buildSegmentFilters;
    private resolveFilters;
    findAll(page?: number, pageSize?: number, search?: string, orderBy?: string, includeTeams?: boolean, user?: any): Promise<{
        data: import("../../entities").Website[];
        count: number;
        page: number;
        pageSize: number;
        orderBy: string;
        search: string;
    }>;
    findOne(websiteId: string, user?: any): Promise<import("../../entities").Website>;
    create(createWebsiteDto: CreateWebsiteDto, user?: any): Promise<import("../../entities").Website>;
    update(websiteId: string, updateWebsiteDto: UpdateWebsiteDto, user?: any): Promise<import("../../entities").Website>;
    delete(websiteId: string, user?: any): Promise<{
        message: string;
    }>;
    reset(websiteId: string, user?: any): Promise<import("../../entities").Website>;
    transfer(websiteId: string, transferDto: TransferWebsiteDto, user?: any): Promise<import("../../entities").Website>;
    getStats(websiteId: string, startAt?: number, endAt?: number, query?: Record<string, any>, user?: any): Promise<{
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
    getDateRange(websiteId: string, user?: any): Promise<any>;
    getActiveVisitors(websiteId: string, user?: any): Promise<any>;
    getPageviews(websiteId: string, startAt?: number, endAt?: number, unit?: string, compare?: string, query?: Record<string, any>, user?: any): Promise<{
        pageviews: {
            x: any;
            y: number;
        }[];
        sessions: {
            x: any;
            y: number;
        }[];
        startDate: Date;
        endDate: Date;
        compare: {
            pageviews: {
                x: any;
                y: number;
            }[];
            sessions: {
                x: any;
                y: number;
            }[];
            startDate: Date;
            endDate: Date;
        };
    } | {
        pageviews: {
            x: any;
            y: number;
        }[];
        sessions: {
            x: any;
            y: number;
        }[];
        startDate?: undefined;
        endDate?: undefined;
        compare?: undefined;
    }>;
    getWeeklyTraffic(websiteId: string, startAt: number, endAt: number, query?: Record<string, any>, user?: any): Promise<any[]>;
    getSessionStats(websiteId: string, startAt: number, endAt: number, query?: Record<string, any>, user?: any): Promise<Record<string, {
        value: number;
    }>>;
    getSessions(websiteId: string, startAt?: number, endAt?: number, page?: number, pageSize?: number, search?: string, userName?: string, tenantName?: string, userNameAlias?: string, tenantNameAlias?: string, query?: Record<string, any>, user?: any): Promise<{
        data: any[];
        count: number;
        page: number;
        pageSize: number;
    }>;
    getSession(websiteId: string, sessionId: string, user?: any): Promise<any>;
    getEvents(websiteId: string, startAt?: number, endAt?: number, page?: number, pageSize?: number, search?: string, eventType?: number, query?: Record<string, any>, user?: any): Promise<{
        data: any[];
        count: number;
        page: number;
        pageSize: number;
    }>;
    getEventsSeries(websiteId: string, startAt?: number, endAt?: number, unit?: string, timezone?: string, query?: Record<string, any>, user?: any): Promise<{
        x: any;
        t: any;
        y: number;
    }[]>;
    getMetrics(websiteId: string, type: string, startAt?: number, endAt?: number, limit?: number, offset?: number, search?: string, path?: string, referrer?: string, title?: string, country?: string, browser?: string, os?: string, device?: string, query?: Record<string, any>, user?: any): Promise<any>;
    getExpandedMetrics(websiteId: string, type: string, startAt?: number, endAt?: number, unit?: string, timezone?: string, limit?: number, offset?: number, query?: Record<string, any>, user?: any): Promise<any>;
    getValues(websiteId: string, type: string, startAt?: number, endAt?: number, search?: string, user?: any): Promise<any>;
    getSessionActivity(websiteId: string, sessionId: string, startAt: number, endAt: number, user?: any): Promise<any[]>;
    getSessionProperties(websiteId: string, sessionId: string, user?: any): Promise<any[]>;
    getEventDataEvents(websiteId: string, startAt: number, endAt: number, event?: string, user?: any): Promise<{
        eventName: any;
        count: number;
    }[]>;
    getEventDataStats(websiteId: string, startAt: number, endAt: number, user?: any): Promise<{
        events: number;
        properties: number;
        values: number;
    }>;
    getEventDataProperties(websiteId: string, startAt: number, endAt: number, user?: any): Promise<{
        eventName: any;
        propertyName: any;
        total: number;
    }[]>;
    getEventDataValues(websiteId: string, startAt: number, endAt: number, propertyName: string, event?: string, user?: any): Promise<{
        value: any;
        total: number;
    }[]>;
    getEventDataFields(websiteId: string, startAt: number, endAt: number, user?: any): Promise<{
        field: any;
        dataType: number;
        count: number;
    }[]>;
    getEventData(websiteId: string, eventId: string, user?: any): Promise<any[]>;
    getSessionDataProperties(websiteId: string, user?: any): Promise<{
        property: any;
        count: number;
    }[]>;
    getSessionDataValues(websiteId: string, propertyName: string, user?: any): Promise<{
        value: any;
        count: number;
    }[]>;
    export(websiteId: string, startAt?: number, endAt?: number, user?: any): Promise<{
        events: string;
        pages: string;
        referrers: string;
        browsers: string;
        os: string;
        devices: string;
        countries: string;
    }>;
}
