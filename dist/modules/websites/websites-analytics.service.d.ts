import { Repository, DataSource } from 'typeorm';
import { WebsiteEvent } from '../../entities/website-event.entity';
import { Session } from '../../entities/session.entity';
import { EventData } from '../../entities/event-data.entity';
import { SessionData } from '../../entities/session-data.entity';
export declare class WebsitesAnalyticsService {
    private websiteEventRepository;
    private sessionRepository;
    private eventDataRepository;
    private sessionDataRepository;
    private dataSource;
    constructor(websiteEventRepository: Repository<WebsiteEvent>, sessionRepository: Repository<Session>, eventDataRepository: Repository<EventData>, sessionDataRepository: Repository<SessionData>, dataSource: DataSource);
    private normalizeFilters;
    private parseFilterValue;
    private hasSessionFilters;
    private applyFiltersToQueryBuilder;
    private buildSqlFilterConditions;
    getActiveVisitors(websiteId: string): Promise<any>;
    getPageviewStats(websiteId: string, startDate: Date, endDate: Date, unit?: string, filters?: Record<string, any>): Promise<{
        x: any;
        y: number;
    }[]>;
    getSessionStats(websiteId: string, startDate: Date, endDate: Date, unit?: string, filters?: Record<string, any>): Promise<{
        x: any;
        y: number;
    }[]>;
    getValues(websiteId: string, column: string, startDate: Date, endDate: Date, search?: string): Promise<any>;
    getSessionDataValueList(websiteId: string, dataKey: string, startDate: Date, endDate: Date, search?: string): Promise<any>;
    getWebsiteSessions(websiteId: string, startDate: Date, endDate: Date, page?: number, pageSize?: number, search?: string, userName?: string, tenantName?: string, filters?: Record<string, any>): Promise<{
        data: any[];
        count: number;
        page: number;
        pageSize: number;
    }>;
    getWebsiteSession(websiteId: string, sessionId: string): Promise<any>;
    getWebsiteEvents(websiteId: string, startDate: Date, endDate: Date, page?: number, pageSize?: number, search?: string, eventType?: number, filters?: Record<string, any>): Promise<{
        data: any[];
        count: number;
        page: number;
        pageSize: number;
    }>;
    getPageviewMetrics(websiteId: string, type: string, startDate: Date, endDate: Date, limit?: number, offset?: number, filters?: Record<string, any>): Promise<any>;
    getSessionMetrics(websiteId: string, type: string, startDate: Date, endDate: Date, limit?: number, offset?: number, filters?: Record<string, any>): Promise<{
        country: any;
        x: any;
        y: number;
    }[]>;
    getEventMetrics(websiteId: string, type: string, startDate: Date, endDate: Date, limit?: number, offset?: number, filters?: Record<string, any>): Promise<{
        x: any;
        y: number;
    }[]>;
    getWebsiteSessionStats(websiteId: string, startDate: Date, endDate: Date, filters?: Record<string, any>): Promise<{
        pageviews: number;
        visitors: number;
        visits: number;
        countries: number;
        events: number;
    }>;
    getWeeklyTraffic(websiteId: string, startDate: Date, endDate: Date, filters?: Record<string, any>): Promise<any[]>;
    getSessionActivity(websiteId: string, sessionId: string, startDate: Date, endDate: Date): Promise<any[]>;
    getSessionData(websiteId: string, sessionId: string): Promise<any[]>;
    getEventDataEvents(websiteId: string, startDate: Date, endDate: Date, eventName?: string): Promise<{
        eventName: any;
        count: number;
    }[]>;
    getEventData(websiteId: string, eventId: string): Promise<any[]>;
    getEventDataStats(websiteId: string, startDate: Date, endDate: Date): Promise<{
        events: number;
        properties: number;
        values: number;
    }>;
    getEventDataProperties(websiteId: string, startDate: Date, endDate: Date): Promise<{
        eventName: any;
        propertyName: any;
        total: number;
    }[]>;
    getEventDataValues(websiteId: string, propertyName: string, startDate: Date, endDate: Date, eventName?: string): Promise<{
        value: any;
        total: number;
    }[]>;
    getEventStats(websiteId: string, startDate: Date, endDate: Date, unit?: string, filters?: Record<string, any>): Promise<{
        x: any;
        t: any;
        y: number;
    }[]>;
    getEventDataFields(websiteId: string, startDate: Date, endDate: Date): Promise<{
        field: any;
        dataType: number;
        count: number;
    }[]>;
    getSessionDataProperties(websiteId: string): Promise<{
        property: any;
        count: number;
    }[]>;
    getSessionDataValues(websiteId: string, propertyName: string): Promise<{
        value: any;
        count: number;
    }[]>;
    getChannelMetrics(websiteId: string, startDate: Date, endDate: Date, filters?: Record<string, any>): Promise<any>;
    getChannelExpandedMetrics(websiteId: string, startDate: Date, endDate: Date, limit?: number, offset?: number): Promise<any>;
    getExpandedMetrics(websiteId: string, type: string, startDate: Date, endDate: Date, unit?: string, limit?: number, offset?: number, filters?: Record<string, any>): Promise<any>;
    getSessionExpandedMetrics(websiteId: string, type: string, startDate: Date, endDate: Date, limit?: number, offset?: number, filters?: Record<string, any>): Promise<any>;
    getPageviewExpandedMetrics(websiteId: string, type: string, startDate: Date, endDate: Date, limit?: number, offset?: number, filters?: Record<string, any>): Promise<any>;
    getEventExpandedMetrics(websiteId: string, type: string, startDate: Date, endDate: Date, limit?: number, offset?: number, filters?: Record<string, any>): Promise<any>;
}
