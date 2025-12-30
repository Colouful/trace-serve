import { WebsitesService } from '../websites/websites.service';
export declare class AdminWebsitesController {
    private readonly websitesService;
    constructor(websitesService: WebsitesService);
    findAll(page?: number, pageSize?: number, search?: string, orderBy?: string, sortDescending?: boolean, user?: any): Promise<{
        data: import("../../entities").Website[];
        count: number;
        page: number;
        pageSize: number;
        orderBy: string;
        search: string;
    }>;
}
