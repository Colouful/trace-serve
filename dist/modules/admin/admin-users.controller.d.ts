import { UsersService } from '../users/users.service';
export declare class AdminUsersController {
    private readonly usersService;
    constructor(usersService: UsersService);
    findAll(page?: number, pageSize?: number, search?: string, orderBy?: string, sortDescending?: boolean, user?: any): Promise<{
        data: import("../../entities").User[];
        count: number;
        page: number;
        pageSize: number;
        orderBy: string;
        sortDescending: boolean;
        search: string;
    }>;
}
