import { Repository } from 'typeorm';
import { TeamsService } from './teams.service';
import { CreateTeamDto } from './dto/create-team.dto';
import { UpdateTeamDto } from './dto/update-team.dto';
import { JoinTeamDto } from './dto/join-team.dto';
import { CreateTeamUserDto } from './dto/create-team-user.dto';
import { UpdateTeamUserDto } from './dto/update-team-user.dto';
import { Link } from '../../entities/link.entity';
import { Pixel } from '../../entities/pixel.entity';
import { TeamUser } from '../../entities/team-user.entity';
export declare class TeamsController {
    private readonly teamsService;
    private linkRepository;
    private pixelRepository;
    private teamUserRepository;
    constructor(teamsService: TeamsService, linkRepository: Repository<Link>, pixelRepository: Repository<Pixel>, teamUserRepository: Repository<TeamUser>);
    findAll(page?: number, pageSize?: number, search?: string, orderBy?: string, sortDescending?: boolean, user?: any): Promise<{
        data: import("../../entities").Team[];
        count: number;
        page: number;
        pageSize: number;
        orderBy: string;
        search: string;
    }>;
    create(createTeamDto: CreateTeamDto, user?: any): Promise<import("../../entities").Team>;
    joinTeam(joinTeamDto: JoinTeamDto, user?: any): Promise<TeamUser>;
    getTeamUsers(teamId: string, page?: number, pageSize?: number, search?: string, user?: any): Promise<{
        data: TeamUser[];
        count: number;
        page: number;
        pageSize: number;
        search: string;
    }>;
    createTeamUser(teamId: string, createTeamUserDto: CreateTeamUserDto, user?: any): Promise<TeamUser>;
    getTeamUser(teamId: string, userId: string, user?: any): Promise<TeamUser>;
    updateTeamUser(teamId: string, userId: string, updateTeamUserDto: UpdateTeamUserDto, user?: any): Promise<TeamUser>;
    deleteTeamUser(teamId: string, userId: string, user?: any): Promise<{
        message: string;
    }>;
    getTeamWebsites(teamId: string, page?: number, pageSize?: number, search?: string, user?: any): Promise<{
        data: import("../../entities").Website[];
        count: number;
        page: number;
        pageSize: number;
        search: string;
    }>;
    getTeamLinks(teamId: string, page?: number, pageSize?: number, search?: string, user?: any): Promise<{
        data: Link[];
        count: number;
        page: number;
        pageSize: number;
        search: string;
    }>;
    getTeamPixels(teamId: string, page?: number, pageSize?: number, search?: string, user?: any): Promise<{
        data: Pixel[];
        count: number;
        page: number;
        pageSize: number;
        search: string;
    }>;
    update(teamId: string, updateTeamDto: UpdateTeamDto, user?: any): Promise<import("../../entities").Team>;
    updateByPost(teamId: string, updateTeamDto: UpdateTeamDto, user?: any): Promise<import("../../entities").Team>;
    delete(teamId: string, user?: any): Promise<{
        message: string;
    }>;
    findOne(teamId: string, user?: any): Promise<import("../../entities").Team>;
}
