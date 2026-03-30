"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = exports.SPEED_ENV = void 0;
const common_1 = require("@nestjs/common");
const app_controller_1 = require("./app.controller");
const app_service_1 = require("./app.service");
const typeorm_1 = require("@nestjs/typeorm");
const core_1 = require("@nestjs/core");
const throttler_1 = require("@nestjs/throttler");
const jwt_guard_1 = require("./core/guard/jwt.guard");
const schedule_1 = require("@nestjs/schedule");
const logger_middleware_1 = require("./core/middleware/logger.middleware");
const config_1 = require("@nestjs/config");
const transform_filter_1 = require("./core/filter/transform.filter");
const redis_cache_module_1 = require("./redis/redis-cache.module");
const auth_module_1 = require("./modules/auth/auth.module");
const config_module_1 = require("./modules/config/config.module");
const users_module_1 = require("./modules/users/users.module");
const me_module_1 = require("./modules/me/me.module");
const websites_module_1 = require("./modules/websites/websites.module");
const admin_module_1 = require("./modules/admin/admin.module");
const teams_module_1 = require("./modules/teams/teams.module");
const links_module_1 = require("./modules/links/links.module");
const pixels_module_1 = require("./modules/pixels/pixels.module");
const send_module_1 = require("./modules/send/send.module");
const realtime_module_1 = require("./modules/realtime/realtime.module");
const share_module_1 = require("./modules/share/share.module");
const batch_module_1 = require("./modules/batch/batch.module");
const segments_module_1 = require("./modules/segments/segments.module");
const reports_module_1 = require("./modules/reports/reports.module");
const scripts_module_1 = require("./modules/scripts/scripts.module");
const permissions_module_1 = require("./common/services/permissions.module");
const tracking_module_1 = require("./modules/tracking/tracking.module");
const ai_module_1 = require("./modules/ai/ai.module");
const telemetry_ai_dev_module_1 = require("./modules/telemetry-ai-dev/telemetry-ai-dev.module");
const envFilePath = [];
exports.SPEED_ENV = process.env.SPEED_ENV || 'dev';
console.log('SPEED_ENV', exports.SPEED_ENV);
if (exports.SPEED_ENV === 'prod') {
    envFilePath.push('.env.prod');
}
else if (exports.SPEED_ENV === 'pre') {
    envFilePath.push('.env.pre');
}
else {
    envFilePath.push('.env');
}
let AppModule = class AppModule {
    configure(consumer) {
        consumer
            .apply(logger_middleware_1.LoggerMiddleware)
            .forRoutes('*');
    }
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({
                isGlobal: true,
                envFilePath,
            }),
            schedule_1.ScheduleModule.forRoot(),
            throttler_1.ThrottlerModule.forRoot([
                {
                    ttl: 60,
                    limit: 300,
                },
            ]),
            typeorm_1.TypeOrmModule.forRootAsync({
                imports: [config_1.ConfigModule],
                inject: [config_1.ConfigService],
                useFactory: async (configService) => ({
                    type: 'mysql',
                    host: configService.get('DB_HOST', 'localhost'),
                    port: configService.get('DB_PORT', 3306),
                    username: configService.get('DB_USER', 'root'),
                    password: configService.get('DB_PASSWORD', ''),
                    database: configService.get('DB_DATABASE', 'trace_pilot'),
                    autoLoadEntities: configService.get('DB_AUTO_LOAD_ENTITIES', true),
                    timezone: '+08:00',
                    synchronize: false,
                    retryDelay: 500,
                    retryAttempts: 10,
                }),
            }),
            redis_cache_module_1.RedisCacheModule,
            auth_module_1.AuthModule,
            config_module_1.ConfigModule,
            users_module_1.UsersModule,
            me_module_1.MeModule,
            websites_module_1.WebsitesModule,
            admin_module_1.AdminModule,
            teams_module_1.TeamsModule,
            links_module_1.LinksModule,
            pixels_module_1.PixelsModule,
            send_module_1.SendModule,
            realtime_module_1.RealtimeModule,
            share_module_1.ShareModule,
            batch_module_1.BatchModule,
            segments_module_1.SegmentsModule,
            reports_module_1.ReportsModule,
            scripts_module_1.ScriptsModule,
            permissions_module_1.PermissionsModule,
            tracking_module_1.TrackingModule,
            ai_module_1.AiModule,
            telemetry_ai_dev_module_1.TelemetryAiDevModule,
        ],
        controllers: [app_controller_1.AppController],
        providers: [
            app_service_1.AppService,
            {
                provide: core_1.APP_FILTER,
                useClass: transform_filter_1.HttpExceptionFilter,
            },
            {
                provide: core_1.APP_GUARD,
                useClass: throttler_1.ThrottlerGuard,
            },
            {
                provide: core_1.APP_GUARD,
                useClass: jwt_guard_1.JwtAuthGuard,
            },
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map