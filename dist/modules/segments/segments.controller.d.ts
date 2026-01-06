import { SegmentsService } from './segments.service';
import { CreateSegmentDto } from './dto/create-segment.dto';
import { UpdateSegmentDto } from './dto/update-segment.dto';
import { WebsitesService } from '../websites/websites.service';
export declare class SegmentsController {
    private readonly segmentsService;
    private readonly websitesService;
    constructor(segmentsService: SegmentsService, websitesService: WebsitesService);
    findAll(websiteId: string, type?: string, page?: number, pageSize?: number, search?: string, user?: any): Promise<{
        data: import("../../entities").Segment[];
        count: number;
        page: number;
        pageSize: number;
    }>;
    findOne(websiteId: string, segmentId: string, user?: any): Promise<import("../../entities").Segment>;
    updatePost(websiteId: string, segmentId: string, updateSegmentDto: UpdateSegmentDto, user?: any): Promise<import("../../entities").Segment>;
    update(websiteId: string, segmentId: string, updateSegmentDto: UpdateSegmentDto, user?: any): Promise<import("../../entities").Segment>;
    create(websiteId: string, createSegmentDto: CreateSegmentDto, user?: any): Promise<import("../../entities").Segment>;
    remove(websiteId: string, segmentId: string, user?: any): Promise<{
        success: boolean;
    }>;
}
