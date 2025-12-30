import { ExecutionContext } from '@nestjs/common';
declare const JwtAuthGuard_base: import("@nestjs/passport").Type<import("@nestjs/passport").IAuthGuard>;
export declare class JwtAuthGuard extends JwtAuthGuard_base {
    private readonly logger;
    requestUrl: string;
    private request;
    constructor();
    getRequest(context: ExecutionContext): any;
    handleRequest<User>(err: any, user: User, info: any): User;
}
export {};
