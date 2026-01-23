import { ReportsService } from './reports.service';
import { CreateReportDto } from './dto/create-report.dto';
import { UpdateReportDto } from './dto/update-report.dto';
import { BreakdownRequestDto } from './dto/breakdown.dto';
import { GoalRequestDto } from './dto/goal.dto';
import { FunnelRequestDto } from './dto/funnel.dto';
import { JourneyRequestDto } from './dto/journey.dto';
import { WebsitesService } from '../websites/websites.service';
export declare class ReportsController {
    private readonly reportsService;
    private readonly websitesService;
    constructor(reportsService: ReportsService, websitesService: WebsitesService);
    findAll(websiteId: string, type?: string, page?: number, pageSize?: number, search?: string, user?: any): Promise<{
        data: import("../../entities").Report[];
        count: number;
        page: number;
        pageSize: number;
    }>;
    create(createReportDto: CreateReportDto, user?: any): Promise<import("../../entities").Report>;
    getBreakdown(breakdownDto: BreakdownRequestDto, user?: any): Promise<any>;
    getJourney(reportDto: JourneyRequestDto, user?: any): Promise<any>;
    getAttribution(reportDto: BreakdownRequestDto, user?: any): Promise<any[]>;
    getFunnel(reportDto: FunnelRequestDto, user?: any): Promise<{
        visitors: any;
        previous: any;
        dropped: number;
        dropoff: number;
        remaining: number;
        type: "path" | "event";
        value: string;
    }[]>;
    getGoal(reportDto: GoalRequestDto, user?: any): Promise<{
        num: number;
        total: number;
        numUsers: any;
        totalUsers: any;
    }>;
    getRevenue(reportDto: BreakdownRequestDto, user?: any): Promise<{
        chart: any[];
        total: {
            sum: number;
            count: number;
            unique_count: number;
        };
        country: any[];
    }>;
    getUtm(reportDto: BreakdownRequestDto, user?: any): Promise<Record<string, any[]>>;
    getRetention(reportDto: BreakdownRequestDto, user?: any): Promise<any>;
    findOne(reportId: string, user?: any): Promise<import("../../entities").Report>;
    update(reportId: string, updateReportDto: UpdateReportDto, user?: any): Promise<import("../../entities").Report>;
    updateByPost(reportId: string, updateReportDto: UpdateReportDto, user?: any): Promise<import("../../entities").Report>;
    remove(reportId: string, user?: any): Promise<{
        success: boolean;
    }>;
}
