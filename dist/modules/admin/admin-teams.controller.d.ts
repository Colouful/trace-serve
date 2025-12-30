import { TeamsService } from '../teams/teams.service';
export declare class AdminTeamsController {
    private readonly teamsService;
    constructor(teamsService: TeamsService);
    findAll(page?: number, pageSize?: number, search?: string, orderBy?: string, sortDescending?: boolean, user?: any): Promise<{
        data: import("../../entities").Team[];
        count: number;
        page: number;
        pageSize: number;
        orderBy: string;
        search: string;
    }>;
}
