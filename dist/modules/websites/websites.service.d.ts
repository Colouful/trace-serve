import { Repository, DataSource } from 'typeorm';
import { Website } from '../../entities/website.entity';
import { TeamUser } from '../../entities/team-user.entity';
import { Team } from '../../entities/team.entity';
import { Link } from '../../entities/link.entity';
import { Pixel } from '../../entities/pixel.entity';
import { PermissionsService } from '../../common/services/permissions.service';
import { RedisCacheService } from '../../redis/redis-cache.service';
import { CreateWebsiteDto } from './dto/create-website.dto';
import { UpdateWebsiteDto } from './dto/update-website.dto';
import { TransferWebsiteDto } from './dto/transfer-website.dto';
export declare class WebsitesService {
    private websiteRepository;
    private teamUserRepository;
    private teamRepository;
    private linkRepository;
    private pixelRepository;
    private dataSource;
    private permissionsService;
    private redisCacheService;
    constructor(websiteRepository: Repository<Website>, teamUserRepository: Repository<TeamUser>, teamRepository: Repository<Team>, linkRepository: Repository<Link>, pixelRepository: Repository<Pixel>, dataSource: DataSource, permissionsService: PermissionsService, redisCacheService: RedisCacheService);
    private cacheWebsiteDomain;
    findAll(userId: string, page?: number, pageSize?: number, search?: string, orderBy?: string, includeTeams?: boolean): Promise<{
        data: Website[];
        count: number;
        page: number;
        pageSize: number;
        orderBy: string;
        search: string;
    }>;
    findAllForAdmin(page?: number, pageSize?: number, search?: string, orderBy?: string, sortDescending?: boolean): Promise<{
        data: Website[];
        count: number;
        page: number;
        pageSize: number;
        orderBy: string;
        search: string;
    }>;
    findOne(websiteId: string): Promise<Website>;
    findByShareId(shareId: string): Promise<Website>;
    create(createWebsiteDto: CreateWebsiteDto, userId: string): Promise<Website>;
    update(websiteId: string, updateWebsiteDto: UpdateWebsiteDto): Promise<Website>;
    reset(websiteId: string): Promise<Website>;
    delete(websiteId: string): Promise<void>;
    transfer(websiteId: string, transferDto: TransferWebsiteDto): Promise<Website>;
    getCount(userId: string): Promise<number>;
    canViewWebsite(user: any, websiteId: string, shareToken?: {
        websiteId: string;
    }): Promise<boolean>;
    canViewAllWebsites(user: any): Promise<boolean>;
    canCreateWebsite(user: any): Promise<boolean>;
    canCreateTeamWebsite(user: any, teamId: string): Promise<boolean>;
    canUpdateWebsite(user: any, websiteId: string): Promise<boolean>;
    canDeleteWebsite(user: any, websiteId: string): Promise<boolean>;
    canTransferWebsiteToUser(user: any, websiteId: string, targetUserId: string): Promise<boolean>;
    canTransferWebsiteToTeam(user: any, websiteId: string, targetTeamId: string): Promise<boolean>;
}
