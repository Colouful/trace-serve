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
exports.WebsitesService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const website_entity_1 = require("../../entities/website.entity");
const team_user_entity_1 = require("../../entities/team-user.entity");
const team_entity_1 = require("../../entities/team.entity");
const link_entity_1 = require("../../entities/link.entity");
const pixel_entity_1 = require("../../entities/pixel.entity");
const event_data_entity_1 = require("../../entities/event-data.entity");
const session_data_entity_1 = require("../../entities/session-data.entity");
const website_event_entity_1 = require("../../entities/website-event.entity");
const session_entity_1 = require("../../entities/session.entity");
const revenue_entity_1 = require("../../entities/revenue.entity");
const report_entity_1 = require("../../entities/report.entity");
const segment_entity_1 = require("../../entities/segment.entity");
const uuid_util_1 = require("../../common/utils/uuid.util");
const permissions_service_1 = require("../../common/services/permissions.service");
const redis_cache_service_1 = require("../../redis/redis-cache.service");
const RedisKeyPrefix_1 = require("../../constant/RedisKeyPrefix");
const LengthOfTime_1 = require("../../constant/LengthOfTime");
let WebsitesService = class WebsitesService {
    constructor(websiteRepository, teamUserRepository, teamRepository, linkRepository, pixelRepository, dataSource, permissionsService, redisCacheService) {
        this.websiteRepository = websiteRepository;
        this.teamUserRepository = teamUserRepository;
        this.teamRepository = teamRepository;
        this.linkRepository = linkRepository;
        this.pixelRepository = pixelRepository;
        this.dataSource = dataSource;
        this.permissionsService = permissionsService;
        this.redisCacheService = redisCacheService;
    }
    async cacheWebsiteDomain(websiteId, domain) {
        const key = `${RedisKeyPrefix_1.RedisPrefixWebsiteDomain}${websiteId}`;
        const value = domain?.trim() || '';
        await this.redisCacheService.cacheSet(key, value, LengthOfTime_1.WEBSITE_DOMAIN_CACHE_TTL);
    }
    async findAll(userId, page = 1, pageSize = 20, search, orderBy = 'name', includeTeams = false) {
        const queryBuilder = this.websiteRepository.createQueryBuilder('website');
        if (includeTeams) {
            queryBuilder
                .leftJoin('website.team', 'team')
                .leftJoin('team.members', 'member')
                .where('(website.userId = :userId OR (member.userId = :userId AND member.role = :role))', {
                userId,
                role: 'team-owner',
            });
        }
        else {
            queryBuilder.where('website.userId = :userId', { userId });
        }
        if (search) {
            queryBuilder.andWhere('(website.name LIKE :search OR website.domain LIKE :search)', { search: `%${search}%` });
        }
        queryBuilder.andWhere('website.deletedAt IS NULL');
        const skip = (page - 1) * pageSize;
        queryBuilder.skip(skip).take(pageSize);
        if (orderBy) {
            queryBuilder.orderBy(`website.${orderBy}`, 'ASC');
        }
        queryBuilder.leftJoinAndSelect('website.user', 'user');
        const [data, count] = await queryBuilder.getManyAndCount();
        return {
            data,
            count,
            page,
            pageSize,
            orderBy,
            search,
        };
    }
    async findAllForAdmin(page = 1, pageSize = 20, search, orderBy = 'createdAt', sortDescending = true) {
        const queryBuilder = this.websiteRepository.createQueryBuilder('website');
        if (search) {
            queryBuilder.where('(website.name LIKE :search OR website.domain LIKE :search)', { search: `%${search}%` });
        }
        queryBuilder.andWhere('website.deletedAt IS NULL');
        const skip = (page - 1) * pageSize;
        queryBuilder.skip(skip).take(pageSize);
        if (orderBy) {
            queryBuilder.orderBy(`website.${orderBy}`, sortDescending ? 'DESC' : 'ASC');
        }
        queryBuilder.leftJoinAndSelect('website.user', 'user');
        queryBuilder.leftJoinAndSelect('website.team', 'team');
        queryBuilder.leftJoinAndSelect('team.members', 'member', 'member.role = :role', {
            role: 'team-owner',
        });
        const [data, count] = await queryBuilder.getManyAndCount();
        return {
            data,
            count,
            page,
            pageSize,
            orderBy,
            search,
        };
    }
    async findOne(websiteId) {
        const website = await this.websiteRepository.findOne({
            where: { id: websiteId, deletedAt: null },
            relations: ['user', 'team'],
        });
        if (!website) {
            throw new common_1.NotFoundException('Website not found');
        }
        return website;
    }
    async findByShareId(shareId) {
        return this.websiteRepository.findOne({
            where: { shareId, deletedAt: null },
        });
    }
    async create(createWebsiteDto, userId) {
        const cloudMode = process.env.CLOUD_MODE === 'true';
        const CLOUD_WEBSITE_LIMIT = 3;
        if (cloudMode && !createWebsiteDto.teamId) {
            const count = await this.websiteRepository.count({
                where: { userId, deletedAt: null },
            });
            if (count >= CLOUD_WEBSITE_LIMIT) {
                throw new common_1.ForbiddenException('Website limit reached.');
            }
        }
        const website = this.websiteRepository.create({
            id: createWebsiteDto.id || (0, uuid_util_1.uuid)(),
            name: createWebsiteDto.name,
            domain: createWebsiteDto.domain,
            shareId: createWebsiteDto.shareId,
            createdBy: userId,
            userId: createWebsiteDto.teamId ? null : userId,
            teamId: createWebsiteDto.teamId || null,
        });
        const saved = await this.websiteRepository.save(website);
        await this.cacheWebsiteDomain(saved.id, saved.domain);
        return saved;
    }
    async update(websiteId, updateWebsiteDto) {
        const website = await this.findOne(websiteId);
        const data = {};
        if (updateWebsiteDto.name !== undefined) {
            data.name = updateWebsiteDto.name;
        }
        if (updateWebsiteDto.domain !== undefined) {
            data.domain = updateWebsiteDto.domain;
        }
        if (updateWebsiteDto.shareId !== undefined) {
            data.shareId = updateWebsiteDto.shareId;
        }
        try {
            await this.websiteRepository.update(websiteId, data);
            const updated = await this.findOne(websiteId);
            await this.cacheWebsiteDomain(updated.id, updated.domain);
            return updated;
        }
        catch (error) {
            if (error.message?.toLowerCase().includes('unique constraint') &&
                error.message.includes('share_id')) {
                throw new common_1.BadRequestException('That share ID is already taken.');
            }
            throw error;
        }
    }
    async reset(websiteId) {
        const website = await this.findOne(websiteId);
        const cloudMode = process.env.CLOUD_MODE === 'true';
        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();
        try {
            await queryRunner.manager.delete(revenue_entity_1.Revenue, { websiteId });
            await queryRunner.manager.delete(event_data_entity_1.EventData, { websiteId });
            await queryRunner.manager.delete(session_data_entity_1.SessionData, { websiteId });
            await queryRunner.manager.delete(website_event_entity_1.WebsiteEvent, { websiteId });
            await queryRunner.manager.delete(session_entity_1.Session, { websiteId });
            await queryRunner.manager.update(website_entity_1.Website, { id: websiteId }, { resetAt: new Date() });
            await queryRunner.commitTransaction();
            return this.findOne(websiteId);
        }
        catch (error) {
            await queryRunner.rollbackTransaction();
            throw error;
        }
        finally {
            await queryRunner.release();
        }
    }
    async delete(websiteId) {
        const website = await this.findOne(websiteId);
        const cloudMode = process.env.CLOUD_MODE === 'true';
        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();
        try {
            await queryRunner.manager.delete(revenue_entity_1.Revenue, { websiteId });
            await queryRunner.manager.delete(event_data_entity_1.EventData, { websiteId });
            await queryRunner.manager.delete(session_data_entity_1.SessionData, { websiteId });
            await queryRunner.manager.delete(website_event_entity_1.WebsiteEvent, { websiteId });
            await queryRunner.manager.delete(session_entity_1.Session, { websiteId });
            await queryRunner.manager.delete(report_entity_1.Report, { websiteId });
            await queryRunner.manager.delete(segment_entity_1.Segment, { websiteId });
            if (cloudMode) {
                await queryRunner.manager.update(website_entity_1.Website, { id: websiteId }, { deletedAt: new Date() });
            }
            else {
                await queryRunner.manager.delete(website_entity_1.Website, { id: websiteId });
            }
            await queryRunner.commitTransaction();
            await this.redisCacheService.cacheDel(`${RedisKeyPrefix_1.RedisPrefixWebsiteDomain}${websiteId}`);
        }
        catch (error) {
            await queryRunner.rollbackTransaction();
            throw error;
        }
        finally {
            await queryRunner.release();
        }
    }
    async transfer(websiteId, transferDto) {
        const website = await this.findOne(websiteId);
        const data = {};
        if (transferDto.userId) {
            data.userId = transferDto.userId;
            data.teamId = null;
        }
        else if (transferDto.teamId) {
            data.userId = null;
            data.teamId = transferDto.teamId;
        }
        else {
            throw new common_1.BadRequestException('Either userId or teamId must be provided');
        }
        await this.websiteRepository.update(websiteId, data);
        return this.findOne(websiteId);
    }
    async getCount(userId) {
        return this.websiteRepository.count({
            where: { userId, deletedAt: null },
        });
    }
    async canViewWebsite(user, websiteId, shareToken) {
        const effectiveShareToken = shareToken || user?.shareToken;
        if (effectiveShareToken?.websiteId === websiteId) {
            return true;
        }
        if (!user || !user.userId) {
            return false;
        }
        return this.permissionsService.canViewWebsite({ id: user.userId, role: user.role, isAdmin: user.isAdmin }, websiteId, effectiveShareToken);
    }
    async canViewAllWebsites(user) {
        return this.permissionsService.canViewAllWebsites({
            id: user.userId,
            role: user.role,
            isAdmin: user.isAdmin,
        });
    }
    async canCreateWebsite(user) {
        return this.permissionsService.canCreateWebsite({
            id: user.userId,
            role: user.role,
            isAdmin: user.isAdmin,
        });
    }
    async canCreateTeamWebsite(user, teamId) {
        return this.permissionsService.canCreateTeamWebsite({ id: user.userId, role: user.role, isAdmin: user.isAdmin }, teamId);
    }
    async canUpdateWebsite(user, websiteId) {
        return this.permissionsService.canUpdateWebsite({ id: user.userId, role: user.role, isAdmin: user.isAdmin }, websiteId);
    }
    async canDeleteWebsite(user, websiteId) {
        return this.permissionsService.canDeleteWebsite({ id: user.userId, role: user.role, isAdmin: user.isAdmin }, websiteId);
    }
    async canTransferWebsiteToUser(user, websiteId, targetUserId) {
        return this.permissionsService.canTransferWebsiteToUser({ id: user.userId, role: user.role, isAdmin: user.isAdmin }, websiteId, targetUserId);
    }
    async canTransferWebsiteToTeam(user, websiteId, targetTeamId) {
        return this.permissionsService.canTransferWebsiteToTeam({ id: user.userId, role: user.role, isAdmin: user.isAdmin }, websiteId, targetTeamId);
    }
};
exports.WebsitesService = WebsitesService;
exports.WebsitesService = WebsitesService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(website_entity_1.Website)),
    __param(1, (0, typeorm_1.InjectRepository)(team_user_entity_1.TeamUser)),
    __param(2, (0, typeorm_1.InjectRepository)(team_entity_1.Team)),
    __param(3, (0, typeorm_1.InjectRepository)(link_entity_1.Link)),
    __param(4, (0, typeorm_1.InjectRepository)(pixel_entity_1.Pixel)),
    __param(6, (0, common_1.Inject)((0, common_1.forwardRef)(() => permissions_service_1.PermissionsService))),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.DataSource,
        permissions_service_1.PermissionsService,
        redis_cache_service_1.RedisCacheService])
], WebsitesService);
//# sourceMappingURL=websites.service.js.map