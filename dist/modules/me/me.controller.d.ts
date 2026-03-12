import { UsersService } from '../users/users.service';
import { ChangePasswordDto } from '../users/dto/change-password.dto';
import { AuthService } from '../auth/auth.service';
import { WebsitesService } from '../websites/websites.service';
import { TeamsService } from '../teams/teams.service';
export declare class MeController {
    private readonly usersService;
    private readonly authService;
    private readonly websitesService;
    private readonly teamsService;
    constructor(usersService: UsersService, authService: AuthService, websitesService: WebsitesService, teamsService: TeamsService);
    getMe(user: any): Promise<{
        isAdmin: boolean;
        teams: {
            id: string;
            name: string;
            role: string;
        }[];
        id: string;
        username: string;
        password: string;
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
        reports: import("../../entities").Report[];
    }>;
    changePassword(changePasswordDto: ChangePasswordDto, user: any): Promise<import("../../entities").User>;
    getMyWebsites(page?: number, pageSize?: number, includeTeams?: boolean, user?: any): Promise<{
        data: import("../../entities").Website[];
        count: number;
        page: number;
        pageSize: number;
        orderBy: string;
        search: string;
    }>;
    getMyTeams(page?: number, pageSize?: number, user?: any): Promise<{
        data: import("../../entities").Team[];
        count: number;
        page: number;
        pageSize: number;
        orderBy: string;
        search: string;
    }>;
}
