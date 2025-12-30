import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { WebsitesService } from '../websites/websites.service';
import { TeamsService } from '../teams/teams.service';
export declare class UsersController {
    private readonly usersService;
    private readonly websitesService;
    private readonly teamsService;
    constructor(usersService: UsersService, websitesService: WebsitesService, teamsService: TeamsService);
    findAll(page?: number, pageSize?: number, search?: string, orderBy?: string, sortDescending?: boolean, user?: any): Promise<{
        data: import("../../entities").User[];
        count: number;
        page: number;
        pageSize: number;
        orderBy: string;
        sortDescending: boolean;
        search: string;
    }>;
    findOne(userId: string, user?: any): Promise<import("../../entities").User>;
    create(createUserDto: CreateUserDto, user?: any): Promise<{
        id: string;
        username: string;
        role: string;
        logoUrl?: string;
        displayName?: string;
        createdAt?: Date;
        updatedAt?: Date;
        deletedAt?: Date;
        websites: import("../../entities").Website[];
        createdBy: import("../../entities").Website[];
        links: import("../../entities").Link[];
        pixels: import("../../entities").Pixel[];
        teams: import("../../entities").TeamUser[];
        reports: import("../../entities").Report[];
    }>;
    update(userId: string, updateUserDto: UpdateUserDto, user?: any): Promise<import("../../entities").User>;
    delete(userId: string, user?: any): Promise<{
        message: string;
    }>;
    getUserWebsites(userId: string, page?: number, pageSize?: number, includeTeams?: boolean, user?: any): Promise<{
        data: import("../../entities").Website[];
        count: number;
        page: number;
        pageSize: number;
        orderBy: string;
        search: string;
    }>;
    getUserTeams(userId: string, page?: number, pageSize?: number, user?: any): Promise<{
        data: import("../../entities").Team[];
        count: number;
        page: number;
        pageSize: number;
        orderBy: string;
        search: string;
    }>;
}
