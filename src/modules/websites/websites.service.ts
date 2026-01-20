import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
  Inject,
  forwardRef,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource, In } from 'typeorm';
import { Website } from '../../entities/website.entity';
import { TeamUser } from '../../entities/team-user.entity';
import { Team } from '../../entities/team.entity';
import { Link } from '../../entities/link.entity';
import { Pixel } from '../../entities/pixel.entity';
import { EventData } from '../../entities/event-data.entity';
import { SessionData } from '../../entities/session-data.entity';
import { WebsiteEvent } from '../../entities/website-event.entity';
import { Session } from '../../entities/session.entity';
import { Revenue } from '../../entities/revenue.entity';
import { Report } from '../../entities/report.entity';
import { Segment } from '../../entities/segment.entity';
import { uuid } from '../../common/utils/uuid.util';
import { PermissionsService } from '../../common/services/permissions.service';
import { RedisCacheService } from '../../redis/redis-cache.service';
import { RedisPrefixWebsiteDomain } from '../../constant/RedisKeyPrefix';
import { WEBSITE_DOMAIN_CACHE_TTL } from '../../constant/LengthOfTime';
import { CreateWebsiteDto } from './dto/create-website.dto';
import { UpdateWebsiteDto } from './dto/update-website.dto';
import { TransferWebsiteDto } from './dto/transfer-website.dto';

@Injectable()
export class WebsitesService {
  constructor(
    @InjectRepository(Website)
    private websiteRepository: Repository<Website>,
    @InjectRepository(TeamUser)
    private teamUserRepository: Repository<TeamUser>,
    @InjectRepository(Team)
    private teamRepository: Repository<Team>,
    @InjectRepository(Link)
    private linkRepository: Repository<Link>,
    @InjectRepository(Pixel)
    private pixelRepository: Repository<Pixel>,
    private dataSource: DataSource,
    @Inject(forwardRef(() => PermissionsService))
    private permissionsService: PermissionsService,
    private redisCacheService: RedisCacheService,
  ) {}

  private async cacheWebsiteDomain(
    websiteId: string,
    domain?: string | null,
  ): Promise<void> {
    const key = `${RedisPrefixWebsiteDomain}${websiteId}`;
    const value = domain?.trim() || '';
    await this.redisCacheService.cacheSet(
      key,
      value,
      WEBSITE_DOMAIN_CACHE_TTL,
    );
  }

  async findAll(
    userId: string,
    page: number = 1,
    pageSize: number = 20,
    search?: string,
    orderBy: string = 'name',
    includeTeams: boolean = false,
  ) {
    const queryBuilder = this.websiteRepository.createQueryBuilder('website');

    if (includeTeams) {
      // Include websites where user is team owner
      queryBuilder
        .leftJoin('website.team', 'team')
        .leftJoin('team.members', 'member')
        .where(
          '(website.userId = :userId OR (member.userId = :userId AND member.role = :role))',
          {
            userId,
            role: 'team-owner',
          },
        );
    } else {
      queryBuilder.where('website.userId = :userId', { userId });
    }

    if (search) {
      queryBuilder.andWhere(
        '(website.name LIKE :search OR website.domain LIKE :search)',
        { search: `%${search}%` },
      );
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

  async findAllForAdmin(
    page: number = 1,
    pageSize: number = 20,
    search?: string,
    orderBy: string = 'createdAt',
    sortDescending: boolean = true,
  ) {
    const queryBuilder = this.websiteRepository.createQueryBuilder('website');

    if (search) {
      queryBuilder.where(
        '(website.name LIKE :search OR website.domain LIKE :search)',
        { search: `%${search}%` },
      );
    }

    queryBuilder.andWhere('website.deletedAt IS NULL');

    const skip = (page - 1) * pageSize;
    queryBuilder.skip(skip).take(pageSize);

    if (orderBy) {
      queryBuilder.orderBy(
        `website.${orderBy}`,
        sortDescending ? 'DESC' : 'ASC',
      );
    }

    queryBuilder.leftJoinAndSelect('website.user', 'user');
    queryBuilder.leftJoinAndSelect('website.team', 'team');
    queryBuilder.leftJoinAndSelect(
      'team.members',
      'member',
      'member.role = :role',
      {
        role: 'team-owner',
      },
    );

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

  async findOne(websiteId: string) {
    const website = await this.websiteRepository.findOne({
      where: { id: websiteId, deletedAt: null },
      relations: ['user', 'team'],
    });

    if (!website) {
      throw new NotFoundException('Website not found');
    }

    return website;
  }

  async findByShareId(shareId: string) {
    return this.websiteRepository.findOne({
      where: { shareId, deletedAt: null },
    });
  }

  async create(createWebsiteDto: CreateWebsiteDto, userId: string) {
    const cloudMode = process.env.CLOUD_MODE === 'true';
    const CLOUD_WEBSITE_LIMIT = 3;

    if (cloudMode && !createWebsiteDto.teamId) {
      // Check website limit (would need Redis for this, skipping for now)
      const count = await this.websiteRepository.count({
        where: { userId, deletedAt: null },
      });

      if (count >= CLOUD_WEBSITE_LIMIT) {
        throw new ForbiddenException('Website limit reached.');
      }
    }

    const website = this.websiteRepository.create({
      id: createWebsiteDto.id || uuid(),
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

  async update(websiteId: string, updateWebsiteDto: UpdateWebsiteDto) {
    const website = await this.findOne(websiteId);

    const data: any = {};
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
    } catch (error: any) {
      if (
        error.message?.toLowerCase().includes('unique constraint') &&
        error.message.includes('share_id')
      ) {
        throw new BadRequestException('That share ID is already taken.');
      }
      throw error;
    }
  }

  async reset(websiteId: string) {
    const website = await this.findOne(websiteId);
    const cloudMode = process.env.CLOUD_MODE === 'true';

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      await queryRunner.manager.delete(Revenue, { websiteId });
      await queryRunner.manager.delete(EventData, { websiteId });
      await queryRunner.manager.delete(SessionData, { websiteId });
      await queryRunner.manager.delete(WebsiteEvent, { websiteId });
      await queryRunner.manager.delete(Session, { websiteId });
      await queryRunner.manager.update(
        Website,
        { id: websiteId },
        { resetAt: new Date() },
      );

      await queryRunner.commitTransaction();
      return this.findOne(websiteId);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async delete(websiteId: string) {
    const website = await this.findOne(websiteId);
    const cloudMode = process.env.CLOUD_MODE === 'true';

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      await queryRunner.manager.delete(Revenue, { websiteId });
      await queryRunner.manager.delete(EventData, { websiteId });
      await queryRunner.manager.delete(SessionData, { websiteId });
      await queryRunner.manager.delete(WebsiteEvent, { websiteId });
      await queryRunner.manager.delete(Session, { websiteId });
      await queryRunner.manager.delete(Report, { websiteId });
      await queryRunner.manager.delete(Segment, { websiteId });

      if (cloudMode) {
        await queryRunner.manager.update(
          Website,
          { id: websiteId },
          { deletedAt: new Date() },
        );
      } else {
        await queryRunner.manager.delete(Website, { id: websiteId });
      }

      await queryRunner.commitTransaction();
      await this.redisCacheService.cacheDel(
        `${RedisPrefixWebsiteDomain}${websiteId}`,
      );
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async transfer(websiteId: string, transferDto: TransferWebsiteDto) {
    const website = await this.findOne(websiteId);

    const data: any = {};
    if (transferDto.userId) {
      data.userId = transferDto.userId;
      data.teamId = null;
    } else if (transferDto.teamId) {
      data.userId = null;
      data.teamId = transferDto.teamId;
    } else {
      throw new BadRequestException('Either userId or teamId must be provided');
    }

    await this.websiteRepository.update(websiteId, data);
    return this.findOne(websiteId);
  }

  async getCount(userId: string): Promise<number> {
    return this.websiteRepository.count({
      where: { userId, deletedAt: null },
    });
  }

  async canViewWebsite(
    user: any,
    websiteId: string,
    shareToken?: { websiteId: string },
  ): Promise<boolean> {
    // 如果有 shareToken 且匹配，允许访问（即使没有 userId）
    const effectiveShareToken = shareToken || user?.shareToken;
    if (effectiveShareToken?.websiteId === websiteId) {
      return true;
    }

    // 如果 user 为空或没有 userId，则无法查看网站
    if (!user || !user.userId) {
      return false;
    }
    return this.permissionsService.canViewWebsite(
      { id: user.userId, role: user.role, isAdmin: user.isAdmin },
      websiteId,
      effectiveShareToken,
    );
  }

  async canViewAllWebsites(user: any): Promise<boolean> {
    return this.permissionsService.canViewAllWebsites({
      id: user.userId,
      role: user.role,
      isAdmin: user.isAdmin,
    });
  }

  async canCreateWebsite(user: any): Promise<boolean> {
    return this.permissionsService.canCreateWebsite({
      id: user.userId,
      role: user.role,
      isAdmin: user.isAdmin,
    });
  }

  async canCreateTeamWebsite(user: any, teamId: string): Promise<boolean> {
    return this.permissionsService.canCreateTeamWebsite(
      { id: user.userId, role: user.role, isAdmin: user.isAdmin },
      teamId,
    );
  }

  async canUpdateWebsite(user: any, websiteId: string): Promise<boolean> {
    return this.permissionsService.canUpdateWebsite(
      { id: user.userId, role: user.role, isAdmin: user.isAdmin },
      websiteId,
    );
  }

  async canDeleteWebsite(user: any, websiteId: string): Promise<boolean> {
    return this.permissionsService.canDeleteWebsite(
      { id: user.userId, role: user.role, isAdmin: user.isAdmin },
      websiteId,
    );
  }

  async canTransferWebsiteToUser(
    user: any,
    websiteId: string,
    targetUserId: string,
  ): Promise<boolean> {
    return this.permissionsService.canTransferWebsiteToUser(
      { id: user.userId, role: user.role, isAdmin: user.isAdmin },
      websiteId,
      targetUserId,
    );
  }

  async canTransferWebsiteToTeam(
    user: any,
    websiteId: string,
    targetTeamId: string,
  ): Promise<boolean> {
    return this.permissionsService.canTransferWebsiteToTeam(
      { id: user.userId, role: user.role, isAdmin: user.isAdmin },
      websiteId,
      targetTeamId,
    );
  }
}
