"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const admin_users_controller_1 = require("./admin-users.controller");
const admin_websites_controller_1 = require("./admin-websites.controller");
const admin_teams_controller_1 = require("./admin-teams.controller");
const admin_query_controller_1 = require("./admin-query.controller");
const admin_query_service_1 = require("./admin-query.service");
const ai_query_history_controller_1 = require("./ai-query-history.controller");
const ai_query_history_service_1 = require("./ai-query-history.service");
const adhoc_query_key_guard_1 = require("./guards/adhoc-query-key.guard");
const users_module_1 = require("../users/users.module");
const websites_module_1 = require("../websites/websites.module");
const teams_module_1 = require("../teams/teams.module");
const ai_query_history_entity_1 = require("../../entities/ai-query-history.entity");
const ai_query_history_detail_entity_1 = require("../../entities/ai-query-history-detail.entity");
let AdminModule = class AdminModule {
};
exports.AdminModule = AdminModule;
exports.AdminModule = AdminModule = __decorate([
    (0, common_1.Module)({
        imports: [
            users_module_1.UsersModule,
            websites_module_1.WebsitesModule,
            teams_module_1.TeamsModule,
            typeorm_1.TypeOrmModule.forFeature([ai_query_history_entity_1.AiQueryHistory, ai_query_history_detail_entity_1.AiQueryHistoryDetail]),
        ],
        controllers: [
            admin_users_controller_1.AdminUsersController,
            admin_websites_controller_1.AdminWebsitesController,
            admin_teams_controller_1.AdminTeamsController,
            admin_query_controller_1.AdminQueryController,
            ai_query_history_controller_1.AiQueryHistoryController,
        ],
        providers: [adhoc_query_key_guard_1.AdhocQueryKeyGuard, admin_query_service_1.AdminQueryService, ai_query_history_service_1.AiQueryHistoryService],
    })
], AdminModule);
//# sourceMappingURL=admin.module.js.map