"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WebsitesModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const websites_controller_1 = require("./websites.controller");
const web_watch_public_controller_1 = require("./web-watch-public.controller");
const websites_service_1 = require("./websites.service");
const websites_stats_service_1 = require("./websites-stats.service");
const websites_analytics_service_1 = require("./websites-analytics.service");
const website_entity_1 = require("../../entities/website.entity");
const team_user_entity_1 = require("../../entities/team-user.entity");
const team_entity_1 = require("../../entities/team.entity");
const link_entity_1 = require("../../entities/link.entity");
const pixel_entity_1 = require("../../entities/pixel.entity");
const event_data_entity_1 = require("../../entities/event-data.entity");
const session_data_entity_1 = require("../../entities/session-data.entity");
const website_event_entity_1 = require("../../entities/website-event.entity");
const segment_entity_1 = require("../../entities/segment.entity");
const session_entity_1 = require("../../entities/session.entity");
const revenue_entity_1 = require("../../entities/revenue.entity");
const report_entity_1 = require("../../entities/report.entity");
const permissions_module_1 = require("../../common/services/permissions.module");
const redis_cache_module_1 = require("../../redis/redis-cache.module");
let WebsitesModule = class WebsitesModule {
};
exports.WebsitesModule = WebsitesModule;
exports.WebsitesModule = WebsitesModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([
                website_entity_1.Website,
                team_user_entity_1.TeamUser,
                team_entity_1.Team,
                link_entity_1.Link,
                pixel_entity_1.Pixel,
                event_data_entity_1.EventData,
                session_data_entity_1.SessionData,
                website_event_entity_1.WebsiteEvent,
                session_entity_1.Session,
                revenue_entity_1.Revenue,
                report_entity_1.Report,
                segment_entity_1.Segment,
            ]),
            (0, common_1.forwardRef)(() => permissions_module_1.PermissionsModule),
            redis_cache_module_1.RedisCacheModule,
        ],
        controllers: [websites_controller_1.WebsitesController, web_watch_public_controller_1.WebWatchPublicController],
        providers: [websites_service_1.WebsitesService, websites_stats_service_1.WebsitesStatsService, websites_analytics_service_1.WebsitesAnalyticsService],
        exports: [websites_service_1.WebsitesService, websites_stats_service_1.WebsitesStatsService, websites_analytics_service_1.WebsitesAnalyticsService],
    })
], WebsitesModule);
//# sourceMappingURL=websites.module.js.map