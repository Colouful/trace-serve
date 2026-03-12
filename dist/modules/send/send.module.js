"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SendModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const jwt_1 = require("@nestjs/jwt");
const config_1 = require("@nestjs/config");
const send_controller_1 = require("./send.controller");
const send_service_1 = require("./send.service");
const website_entity_1 = require("../../entities/website.entity");
const link_entity_1 = require("../../entities/link.entity");
const pixel_entity_1 = require("../../entities/pixel.entity");
const session_entity_1 = require("../../entities/session.entity");
const website_event_entity_1 = require("../../entities/website-event.entity");
const event_data_entity_1 = require("../../entities/event-data.entity");
const session_data_entity_1 = require("../../entities/session-data.entity");
const revenue_entity_1 = require("../../entities/revenue.entity");
const redis_cache_module_1 = require("../../redis/redis-cache.module");
let SendModule = class SendModule {
};
exports.SendModule = SendModule;
exports.SendModule = SendModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([
                website_entity_1.Website,
                link_entity_1.Link,
                pixel_entity_1.Pixel,
                session_entity_1.Session,
                website_event_entity_1.WebsiteEvent,
                event_data_entity_1.EventData,
                session_data_entity_1.SessionData,
                revenue_entity_1.Revenue,
            ]),
            jwt_1.JwtModule.registerAsync({
                imports: [config_1.ConfigModule],
                inject: [config_1.ConfigService],
                useFactory: async (configService) => ({
                    secret: configService.get('JWT_SECRET', 'your-secret-key'),
                    signOptions: { expiresIn: '1h' },
                }),
            }),
            redis_cache_module_1.RedisCacheModule,
        ],
        controllers: [send_controller_1.SendController, send_controller_1.HeartbeatController],
        providers: [send_service_1.SendService],
        exports: [send_service_1.SendService],
    })
], SendModule);
//# sourceMappingURL=send.module.js.map