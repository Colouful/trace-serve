"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsersModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const users_controller_1 = require("./users.controller");
const users_service_1 = require("./users.service");
const user_entity_1 = require("../../entities/user.entity");
const website_entity_1 = require("../../entities/website.entity");
const team_entity_1 = require("../../entities/team.entity");
const team_user_entity_1 = require("../../entities/team-user.entity");
const report_entity_1 = require("../../entities/report.entity");
const event_data_entity_1 = require("../../entities/event-data.entity");
const session_data_entity_1 = require("../../entities/session-data.entity");
const website_event_entity_1 = require("../../entities/website-event.entity");
const session_entity_1 = require("../../entities/session.entity");
const revenue_entity_1 = require("../../entities/revenue.entity");
const websites_module_1 = require("../websites/websites.module");
const teams_module_1 = require("../teams/teams.module");
const permissions_module_1 = require("../../common/services/permissions.module");
let UsersModule = class UsersModule {
};
exports.UsersModule = UsersModule;
exports.UsersModule = UsersModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([
                user_entity_1.User,
                website_entity_1.Website,
                team_entity_1.Team,
                team_user_entity_1.TeamUser,
                report_entity_1.Report,
                event_data_entity_1.EventData,
                session_data_entity_1.SessionData,
                website_event_entity_1.WebsiteEvent,
                session_entity_1.Session,
                revenue_entity_1.Revenue,
            ]),
            (0, common_1.forwardRef)(() => websites_module_1.WebsitesModule),
            (0, common_1.forwardRef)(() => teams_module_1.TeamsModule),
            (0, common_1.forwardRef)(() => permissions_module_1.PermissionsModule),
        ],
        controllers: [users_controller_1.UsersController],
        providers: [users_service_1.UsersService],
        exports: [users_service_1.UsersService],
    })
], UsersModule);
//# sourceMappingURL=users.module.js.map