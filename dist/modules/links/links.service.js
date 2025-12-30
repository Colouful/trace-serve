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
exports.LinksService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const link_entity_1 = require("../../entities/link.entity");
const team_user_entity_1 = require("../../entities/team-user.entity");
const uuid_util_1 = require("../../common/utils/uuid.util");
const permissions_util_1 = require("../../common/utils/permissions.util");
const permissions_util_2 = require("../../common/utils/permissions.util");
let LinksService = class LinksService {
    constructor(linkRepository, teamUserRepository) {
        this.linkRepository = linkRepository;
        this.teamUserRepository = teamUserRepository;
    }
    async findAll(userId, page = 1, pageSize = 20, search) {
        const queryBuilder = this.linkRepository.createQueryBuilder('link');
        queryBuilder
            .where('link.userId = :userId', { userId })
            .andWhere('link.deletedAt IS NULL');
        if (search) {
            queryBuilder.andWhere('(link.name LIKE :search OR link.url LIKE :search OR link.slug LIKE :search)', { search: `%${search}%` });
        }
        const skip = (page - 1) * pageSize;
        queryBuilder.skip(skip).take(pageSize);
        queryBuilder.orderBy('link.name', 'ASC');
        const [data, count] = await queryBuilder.getManyAndCount();
        return {
            data,
            count,
            page,
            pageSize,
            search,
        };
    }
    async findOne(linkId) {
        const link = await this.linkRepository.findOne({
            where: { id: linkId, deletedAt: null },
        });
        if (!link) {
            throw new common_1.NotFoundException('Link not found');
        }
        return link;
    }
    async findBySlug(slug) {
        const link = await this.linkRepository.findOne({
            where: { slug, deletedAt: null },
        });
        if (!link) {
            throw new common_1.NotFoundException('Link not found');
        }
        return link;
    }
    async create(createLinkDto, userId) {
        const link = this.linkRepository.create({
            id: createLinkDto.id || (0, uuid_util_1.uuid)(),
            name: createLinkDto.name,
            url: createLinkDto.url,
            slug: createLinkDto.slug,
            userId: createLinkDto.teamId ? null : userId,
            teamId: createLinkDto.teamId || null,
        });
        return this.linkRepository.save(link);
    }
    async update(linkId, updateLinkDto) {
        const link = await this.findOne(linkId);
        const data = {};
        if (updateLinkDto.name !== undefined) {
            data.name = updateLinkDto.name;
        }
        if (updateLinkDto.url !== undefined) {
            data.url = updateLinkDto.url;
        }
        if (updateLinkDto.slug !== undefined) {
            data.slug = updateLinkDto.slug;
        }
        try {
            await this.linkRepository.update(linkId, data);
            return this.findOne(linkId);
        }
        catch (error) {
            if (error.message?.toLowerCase().includes('unique constraint') &&
                error.message.includes('slug')) {
                throw new common_1.BadRequestException('That slug is already taken.');
            }
            throw error;
        }
    }
    async delete(linkId) {
        const link = await this.findOne(linkId);
        await this.linkRepository.delete(linkId);
    }
    async canViewLink(user, linkId) {
        if (user.isAdmin) {
            return true;
        }
        const link = await this.findOne(linkId);
        if (!link) {
            return false;
        }
        if (link.userId) {
            return user.userId === link.userId;
        }
        if (link.teamId) {
            const teamUser = await this.teamUserRepository.findOne({
                where: { teamId: link.teamId, userId: user.userId },
            });
            return !!teamUser;
        }
        return false;
    }
    async canUpdateLink(user, linkId) {
        if (user.isAdmin) {
            return true;
        }
        const link = await this.findOne(linkId);
        if (!link) {
            return false;
        }
        if (link.userId) {
            return user.userId === link.userId;
        }
        if (link.teamId) {
            const teamUser = await this.teamUserRepository.findOne({
                where: { teamId: link.teamId, userId: user.userId },
            });
            return (teamUser && (0, permissions_util_1.hasPermission)(teamUser.role, permissions_util_2.PERMISSIONS.WEBSITE_UPDATE));
        }
        return false;
    }
    async canDeleteLink(user, linkId) {
        if (user.isAdmin) {
            return true;
        }
        const link = await this.findOne(linkId);
        if (!link) {
            return false;
        }
        if (link.userId) {
            return user.userId === link.userId;
        }
        if (link.teamId) {
            const teamUser = await this.teamUserRepository.findOne({
                where: { teamId: link.teamId, userId: user.userId },
            });
            return (teamUser && (0, permissions_util_1.hasPermission)(teamUser.role, permissions_util_2.PERMISSIONS.WEBSITE_DELETE));
        }
        return false;
    }
};
exports.LinksService = LinksService;
exports.LinksService = LinksService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(link_entity_1.Link)),
    __param(1, (0, typeorm_1.InjectRepository)(team_user_entity_1.TeamUser)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], LinksService);
//# sourceMappingURL=links.service.js.map