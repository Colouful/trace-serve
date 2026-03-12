"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SegmentsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const segment_entity_1 = require("../../entities/segment.entity");
const uuid_util_1 = require("../../common/utils/uuid.util");
let SegmentsService = class SegmentsService {
    constructor(segmentRepository) {
        this.segmentRepository = segmentRepository;
    }
    async findAll(websiteId, type, page = 1, pageSize = 20, search) {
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
    async findOne(segmentId) {
        const segment = await this.segmentRepository.findOne({
            where: { id: segmentId },
        });
        if (!segment) {
            throw new common_1.NotFoundException('Segment not found');
        }
        return segment;
    }
    async create(createSegmentDto, websiteId) {
        const segment = this.segmentRepository.create({
            id: createSegmentDto.id || (0, uuid_util_1.uuid)(),
            websiteId,
            type: createSegmentDto.type,
            name: createSegmentDto.name,
            parameters: createSegmentDto.parameters,
        });
        return this.segmentRepository.save(segment);
    }
    async update(segmentId, updateSegmentDto) {
        const segment = await this.findOne(segmentId);
        Object.assign(segment, updateSegmentDto);
        return this.segmentRepository.save(segment);
    }
    async remove(segmentId) {
        const segment = await this.findOne(segmentId);
        return this.segmentRepository.remove(segment);
    }
};
exports.SegmentsService = SegmentsService;
exports.SegmentsService = SegmentsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(segment_entity_1.Segment)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], SegmentsService);
//# sourceMappingURL=segments.service.js.map