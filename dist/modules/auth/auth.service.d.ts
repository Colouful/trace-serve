import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { User } from '../../entities/user.entity';
import { TeamUser } from '../../entities/team-user.entity';
export declare class AuthService {
    private userRepository;
    private teamUserRepository;
    private jwtService;
    private configService;
    constructor(userRepository: Repository<User>, teamUserRepository: Repository<TeamUser>, jwtService: JwtService, configService: ConfigService);
    validateUser(username: string, password: string): Promise<any>;
    login(user: any): Promise<{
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
    verify(userId: string): Promise<{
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
    passwordlessLoginByTicket(ticket: string): Promise<{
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
