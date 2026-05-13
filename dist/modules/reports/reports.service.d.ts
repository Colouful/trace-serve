import { Repository, DataSource } from 'typeorm';
import { Report } from '../../entities/report.entity';
import { WebsiteEvent } from '../../entities/website-event.entity';
import { Session } from '../../entities/session.entity';
import { Segment } from '../../entities/segment.entity';
import { CreateReportDto } from './dto/create-report.dto';
import { UpdateReportDto } from './dto/update-report.dto';
import { BreakdownParametersDto } from './dto/breakdown.dto';
import { GoalParametersDto } from './dto/goal.dto';
import { FunnelParametersDto } from './dto/funnel.dto';
import { JourneyParametersDto } from './dto/journey.dto';
export declare class ReportsService {
    private reportRepository;
    private websiteEventRepository;
    private sessionRepository;
    private segmentRepository;
    private dataSource;
    constructor(reportRepository: Repository<Report>, websiteEventRepository: Repository<WebsiteEvent>, sessionRepository: Repository<Session>, segmentRepository: Repository<Segment>, dataSource: DataSource);
    private buildSegmentFilters;
    private resolveFilters;
    private normalizeFilterAliases;
    private parseFilterValue;
    private addSqlFilterCondition;
    private hasReportSessionFilters;
    private buildReportFilterConditions;
    findAll(websiteId: string, type?: string, page?: number, pageSize?: number, search?: string): Promise<{
        data: Report[];
        count: number;
        page: number;
        pageSize: number;
    }>;
    findOne(reportId: string): Promise<Report>;
    create(createReportDto: CreateReportDto, userId: string): Promise<Report>;
    update(reportId: string, updateReportDto: UpdateReportDto): Promise<Report>;
    remove(reportId: string): Promise<Report>;
    getBreakdown(websiteId: string, parameters: BreakdownParametersDto, filters?: Record<string, any>): Promise<any>;
    getJourney(websiteId: string, parameters: JourneyParametersDto, filters?: Record<string, any>): Promise<any>;
    getAttribution(websiteId: string, parameters: BreakdownParametersDto, filters?: Record<string, any>): Promise<any[]>;
    getFunnel(websiteId: string, parameters: FunnelParametersDto, filters?: Record<string, any>): Promise<{
        visitors: any;
        previous: any;
        dropped: number;
        dropoff: number;
        remaining: number;
        type: "path" | "event";
        value: string;
    }[]>;
    getGoal(websiteId: string, parameters: GoalParametersDto, filters?: Record<string, any>): Promise<{
        num: number;
        total: number;
        numUsers: any;
        totalUsers: any;
    }>;
    getRevenue(websiteId: string, parameters: BreakdownParametersDto, filters?: Record<string, any>): Promise<{
        chart: any[];
        total: {
            sum: number;
            count: number;
            unique_count: number;
        };
        country: any[];
    }>;
    getUtm(websiteId: string, parameters: BreakdownParametersDto, filters?: Record<string, any>): Promise<Record<string, any[]>>;
    getRetention(websiteId: string, parameters: BreakdownParametersDto, filters?: Record<string, any>): Promise<any>;
}
