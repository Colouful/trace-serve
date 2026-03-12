import { Repository } from 'typeorm';
import { Segment } from '../../entities/segment.entity';
import { CreateSegmentDto } from './dto/create-segment.dto';
import { UpdateSegmentDto } from './dto/update-segment.dto';
export declare class SegmentsService {
    private segmentRepository;
    constructor(segmentRepository: Repository<Segment>);
    findAll(websiteId: string, type?: string, page?: number, pageSize?: number, search?: string): Promise<{
        data: Segment[];
        count: number;
        page: number;
        pageSize: number;
    }>;
    findOne(segmentId: string): Promise<Segment>;
    create(createSegmentDto: CreateSegmentDto, websiteId: string): Promise<Segment>;
    update(segmentId: string, updateSegmentDto: UpdateSegmentDto): Promise<Segment>;
    remove(segmentId: string): Promise<Segment>;
}
