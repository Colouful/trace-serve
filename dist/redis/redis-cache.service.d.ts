import { OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
export declare class RedisCacheService implements OnModuleInit {
    private configService;
    private redisClient;
    constructor(configService: ConfigService);
    onModuleInit(): void;
    cacheSet(key: string, value: string, ttl: number): Promise<void>;
    cacheGet(key: string): Promise<string>;
    cacheDel(key: string): Promise<void>;
    cacheClear(): Promise<void>;
    cacheStoreKeys(): Promise<string[]>;
}
