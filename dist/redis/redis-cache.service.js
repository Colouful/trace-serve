"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RedisCacheService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const Redis = require("ioredis");
let RedisCacheService = class RedisCacheService {
    constructor(configService) {
        this.configService = configService;
    }
    onModuleInit() {
        const redisMode = this.configService.get('REDIS_MODE');
        if (redisMode === 'single') {
            this.redisClient = new Redis.default({
                host: this.configService.get('REDIS_HOST'),
                port: this.configService.get('REDIS_PORT'),
                password: this.configService.get('REDIS_PASSWORD'),
                db: this.configService.get('REDIS_DB'),
            });
        }
        else {
            this.redisClient = new Redis.Cluster([
                {
                    host: this.configService.get('REDIS_HOST_1'),
                    port: this.configService.get('REDIS_PORT_1'),
                },
                {
                    host: this.configService.get('REDIS_HOST_2'),
                    port: this.configService.get('REDIS_PORT_2'),
                },
                {
                    host: this.configService.get('REDIS_HOST_3'),
                    port: this.configService.get('REDIS_PORT_3'),
                },
                {
                    host: this.configService.get('REDIS_HOST_4'),
                    port: this.configService.get('REDIS_PORT_4'),
                },
            ], {
                redisOptions: {
                    password: this.configService.get('REDIS_PASSWORD'),
                    db: this.configService.get('REDIS_DB'),
                },
            });
        }
    }
    async cacheSet(key, value, ttl) {
        await this.redisClient.set(key, value, 'EX', ttl);
    }
    async cacheGet(key) {
        return this.redisClient.get(key);
    }
    async cacheDel(key) {
        await this.redisClient.del(key);
    }
    async cacheClear() {
        await this.redisClient.flushdb();
    }
    async cacheStoreKeys() {
        if (this.redisClient instanceof Redis.Cluster) {
            const nodes = this.redisClient.nodes();
            const keys = [];
            for (const node of nodes) {
                keys.push(...(await node.keys('*')));
            }
            return keys;
        }
        return await this.redisClient.keys('*');
    }
};
exports.RedisCacheService = RedisCacheService;
exports.RedisCacheService = RedisCacheService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], RedisCacheService);
//# sourceMappingURL=redis-cache.service.js.map