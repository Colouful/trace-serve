import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Segment } from '../../entities/segment.entity';
import { CreateSegmentDto } from './dto/create-segment.dto';
import { UpdateSegmentDto } from './dto/update-segment.dto';
import { uuid } from '../../common/utils/uuid.util';

@Injectable()
export class SegmentsService {
  constructor(
    @InjectRepository(Segment)
    private segmentRepository: Repository<Segment>,
  ) {}

  async findAll(
    websiteId: string,
    type?: string,
    page: number = 1,
    pageSize: number = 20,
    search?: string,
  ) {
    const queryBuilder = this.segmentRepository.createQueryBuilder('segment');

    queryBuilder.where('segment.website_id = :websiteId', { websiteId });

    if (type) {
      queryBuilder.andWhere('segment.type = :type', { type });
    }

    if (search) {
      queryBuilder.andWhere('segment.name LIKE :search', {
        search: `%${search}%`,
      });
    }

    const skip = (page - 1) * pageSize;
    queryBuilder.skip(skip).take(pageSize);
    queryBuilder.orderBy('segment.created_at', 'DESC');

    const [data, count] = await queryBuilder.getManyAndCount();

    return {
      data,
      count,
      page,
      pageSize,
    };
  }

  async findOne(segmentId: string) {
    const segment = await this.segmentRepository.findOne({
      where: { id: segmentId },
    });

    if (!segment) {
      throw new NotFoundException('Segment not found');
    }

    return segment;
  }

  async create(createSegmentDto: CreateSegmentDto, websiteId: string) {
    const segment = this.segmentRepository.create({
      id: createSegmentDto.id || uuid(),
      websiteId,
      type: createSegmentDto.type,
      name: createSegmentDto.name,
      parameters: createSegmentDto.parameters,
    });

    return this.segmentRepository.save(segment);
  }

  async update(segmentId: string, updateSegmentDto: UpdateSegmentDto) {
    const segment = await this.findOne(segmentId);

    Object.assign(segment, updateSegmentDto);

    return this.segmentRepository.save(segment);
  }

  async remove(segmentId: string) {
    const segment = await this.findOne(segmentId);
    return this.segmentRepository.remove(segment);
  }
}
