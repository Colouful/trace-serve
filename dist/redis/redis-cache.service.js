"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RedisCacheService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const Redis = __importStar(require("ioredis"));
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