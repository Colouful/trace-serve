import { Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
declare const JwtStrategy_base: new (...args: any[]) => Strategy;
export declare class JwtStrategy extends JwtStrategy_base {
    private configService;
    private readonly logger;
    constructor(configService: ConfigService);
    validate(payload: any): Promise<{
        userId: any;
        role: any;
        isAdmin: boolean;
    }>;
}
export {};
