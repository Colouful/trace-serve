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
exports.PixelsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const pixel_entity_1 = require("../../entities/pixel.entity");
const team_user_entity_1 = require("../../entities/team-user.entity");
const uuid_util_1 = require("../../common/utils/uuid.util");
const permissions_util_1 = require("../../common/utils/permissions.util");
const permissions_util_2 = require("../../common/utils/permissions.util");
let PixelsService = class PixelsService {
    constructor(pixelRepository, teamUserRepository) {
        this.pixelRepository = pixelRepository;
        this.teamUserRepository = teamUserRepository;
    }
    async findAll(userId, page = 1, pageSize = 20, search) {
        const queryBuilder = this.pixelRepository.createQueryBuilder('pixel');
        queryBuilder
            .where('pixel.userId = :userId', { userId })
            .andWhere('pixel.deletedAt IS NULL');
        if (search) {
            queryBuilder.andWhere('(pixel.name LIKE :search OR pixel.slug LIKE :search)', {
                search: `%${search}%`,
            });
        }
        const skip = (page - 1) * pageSize;
        queryBuilder.skip(skip).take(pageSize);
        queryBuilder.orderBy('pixel.name', 'ASC');
        const [data, count] = await queryBuilder.getManyAndCount();
        return {
            data,
            count,
            page,
            pageSize,
            search,
        };
    }
    async findOne(pixelId) {
        const pixel = await this.pixelRepository.findOne({
            where: { id: pixelId, deletedAt: null },
        });
        if (!pixel) {
            throw new common_1.NotFoundException('Pixel not found');
        }
        return pixel;
    }
    async findBySlug(slug) {
        const pixel = await this.pixelRepository.findOne({
            where: { slug, deletedAt: null },
        });
        if (!pixel) {
            throw new common_1.NotFoundException('Pixel not found');
        }
        return pixel;
    }
    async create(createPixelDto, userId) {
        const pixel = this.pixelRepository.create({
            id: createPixelDto.id || (0, uuid_util_1.uuid)(),
            name: createPixelDto.name,
            slug: createPixelDto.slug,
            userId: createPixelDto.teamId ? null : userId,
            teamId: createPixelDto.teamId || null,
        });
        return this.pixelRepository.save(pixel);
    }
    async update(pixelId, updatePixelDto) {
        const pixel = await this.findOne(pixelId);
        const data = {};
        if (updatePixelDto.name !== undefined) {
            data.name = updatePixelDto.name;
        }
        if (updatePixelDto.slug !== undefined) {
            data.slug = updatePixelDto.slug;
        }
        try {
            await this.pixelRepository.update(pixelId, data);
            return this.findOne(pixelId);
        }
        catch (error) {
            if (error.message?.toLowerCase().includes('unique constraint') &&
                error.message.includes('slug')) {
                throw new common_1.BadRequestException('That slug is already taken.');
            }
            throw error;
        }
    }
    async delete(pixelId) {
        const pixel = await this.findOne(pixelId);
        await this.pixelRepository.delete(pixelId);
    }
    async canViewPixel(user, pixelId) {
        if (user.isAdmin) {
            return true;
        }
        const pixel = await this.findOne(pixelId);
        if (!pixel) {
            return false;
        }
        if (pixel.userId) {
            return user.userId === pixel.userId;
        }
        if (pixel.teamId) {
            const teamUser = await this.teamUserRepository.findOne({
                where: { teamId: pixel.teamId, userId: user.userId },
            });
            return !!teamUser;
        }
        return false;
    }
    async canUpdatePixel(user, pixelId) {
        if (user.isAdmin) {
            return true;
        }
        const pixel = await this.findOne(pixelId);
        if (!pixel) {
            return false;
        }
        if (pixel.userId) {
            return user.userId === pixel.userId;
        }
        if (pixel.teamId) {
            const teamUser = await this.teamUserRepository.findOne({
                where: { teamId: pixel.teamId, userId: user.userId },
            });
            return (teamUser && (0, permissions_util_1.hasPermission)(teamUser.role, permissions_util_2.PERMISSIONS.WEBSITE_UPDATE));
        }
        return false;
    }
    async canDeletePixel(user, pixelId) {
        if (user.isAdmin) {
            return true;
        }
        const pixel = await this.findOne(pixelId);
        if (!pixel) {
            return false;
        }
        if (pixel.userId) {
            return user.userId === pixel.userId;
        }
        if (pixel.teamId) {
            const teamUser = await this.teamUserRepository.findOne({
                where: { teamId: pixel.teamId, userId: user.userId },
            });
            return (teamUser && (0, permissions_util_1.hasPermission)(teamUser.role, permissions_util_2.PERMISSIONS.WEBSITE_DELETE));
        }
        return false;
    }
};
exports.PixelsService = PixelsService;
exports.PixelsService = PixelsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(pixel_entity_1.Pixel)),
    __param(1, (0, typeorm_1.InjectRepository)(team_user_entity_1.TeamUser)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], PixelsService);
//# sourceMappingURL=pixels.service.js.map