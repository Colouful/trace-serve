import { Repository, DataSource } from 'typeorm';
import { Team } from '../../entities/team.entity';
import { TeamUser } from '../../entities/team-user.entity';
import { Website } from '../../entities/website.entity';
import { PermissionsService } from '../../common/services/permissions.service';
import { CreateTeamDto } from './dto/create-team.dto';
import { UpdateTeamDto } from './dto/update-team.dto';
export declare class TeamsService {
    private teamRepository;
    private teamUserRepository;
    private websiteRepository;
    private dataSource;
    private permissionsService;
    private readonly logger;
    constructor(teamRepository: Repository<Team>, teamUserRepository: Repository<TeamUser>, websiteRepository: Repository<Website>, dataSource: DataSource, permissionsService: PermissionsService);
    findAll(userId: string, page?: number, pageSize?: number, search?: string, orderBy?: string, sortDescending?: boolean): Promise<{
        data: Team[];
        count: number;
        page: number;
        pageSize: number;
        orderBy: string;
        search: string;
    }>;
    findAllForUser(userId: string): Promise<Team[]>;
    findOne(teamId: string, includeMembers?: boolean): Promise<Team>;
    findByAccessCode(accessCode: string): Promise<Team>;
    create(createTeamDto: CreateTeamDto, userId: string): Promise<Team>;
    update(teamId: string, updateTeamDto: UpdateTeamDto): Promise<Team>;
    delete(teamId: string): Promise<void>;
    joinTeam(accessCode: string, userId: string): Promise<TeamUser>;
    getTeamUser(teamId: string, userId: string): Promise<TeamUser>;
    canCreateTeam(user: any): Promise<boolean>;
    canViewTeam(user: any, teamId: string): Promise<boolean>;
    canUpdateTeam(user: any, teamId: string): Promise<boolean>;
    canDeleteTeam(user: any, teamId: string): Promise<boolean>;
    canDeleteTeamUser(user: any, teamId: string, removeUserId: string): Promise<boolean>;
    getTeamUsers(teamId: string, page?: number, pageSize?: number, search?: string): Promise<{
        data: TeamUser[];
        count: number;
        page: number;
        pageSize: number;
        search: string;
    }>;
    createTeamUser(teamId: string, userId: string, role: string): Promise<TeamUser>;
    updateTeamUser(teamUserId: string, role: string): Promise<TeamUser>;
    removeTeamUser(teamId: string, userId: string): Promise<void>;
    getTeamWebsites(teamId: string, page?: number, pageSize?: number, search?: string): Promise<{
        data: Website[];
        count: number;
        page: number;
        pageSize: number;
        search: string;
    }>;
    findAllForAdmin(page?: number, pageSize?: number, search?: string, orderBy?: string, sortDescending?: boolean): Promise<{
        data: any[];
        count: number;
        page: number;
        pageSize: number;
        orderBy: string;
        search: string;
    }>;
    isLastOwner(teamId: string): Promise<boolean>;
    getOwnerCount(teamId: string): Promise<number>;
    safeUpdateTeamUserRole(teamId: string, userId: string, newRole: string, operatorId: string, operatorIsAdmin: boolean): Promise<TeamUser>;
}
