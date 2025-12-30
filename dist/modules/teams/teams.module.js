"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TeamsModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const teams_controller_1 = require("./teams.controller");
const teams_service_1 = require("./teams.service");
const team_entity_1 = require("../../entities/team.entity");
const team_user_entity_1 = require("../../entities/team-user.entity");
const website_entity_1 = require("../../entities/website.entity");
const user_entity_1 = require("../../entities/user.entity");
const link_entity_1 = require("../../entities/link.entity");
const pixel_entity_1 = require("../../entities/pixel.entity");
const permissions_module_1 = require("../../common/services/permissions.module");
let TeamsModule = class TeamsModule {
};
exports.TeamsModule = TeamsModule;
exports.TeamsModule = TeamsModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([team_entity_1.Team, team_user_entity_1.TeamUser, website_entity_1.Website, user_entity_1.User, link_entity_1.Link, pixel_entity_1.Pixel]),
            (0, common_1.forwardRef)(() => permissions_module_1.PermissionsModule),
        ],
        controllers: [teams_controller_1.TeamsController],
        providers: [teams_service_1.TeamsService],
        exports: [teams_service_1.TeamsService],
    })
], TeamsModule);
//# sourceMappingURL=teams.module.js.map