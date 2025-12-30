"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RedisCacheModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const redis_cache_service_1 = require("./redis-cache.service");
const SPEED_ENV = process.env.SPEED_ENV || 'dev';
const envFilePath = [];
if (SPEED_ENV === 'prod') {
    envFilePath.push('.env.prod');
}
else if (SPEED_ENV === 'pre') {
    envFilePath.push('.env.pre');
}
else {
    envFilePath.push('.env');
}
let RedisCacheModule = class RedisCacheModule {
};
exports.RedisCacheModule = RedisCacheModule;
exports.RedisCacheModule = RedisCacheModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({
                isGlobal: true,
                envFilePath,
            }),
        ],
        providers: [redis_cache_service_1.RedisCacheService, config_1.ConfigService],
        exports: [redis_cache_service_1.RedisCacheService],
    })
], RedisCacheModule);
//# sourceMappingURL=redis-cache.module.js.map