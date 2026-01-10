import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    getCaptcha(): Promise<{
        captchaId: string;
        captchaSvg: string;
    }>;
    login(loginDto: LoginDto): Promise<{
        failureCount: number;
        token: string;
        user: {
            id: any;
            username: any;
            role: any;
            createdAt: any;
            isAdmin: boolean;
            teams: {
                id: string;
                name: string;
                role: string;
            }[];
        };
    }>;
    verify(req: any): Promise<{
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
    logout(): Promise<{
        message: string;
    }>;
    sso(req: any): Promise<{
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
    passwordlessLogin(ticket: string): Promise<{
        token: string;
        userInfo: {
            id: any;
            username: any;
            role: any;
            createdAt: any;
            isAdmin: boolean;
            teams: {
                id: string;
                name: string;
                role: string;
            }[];
        };
    }>;
}
