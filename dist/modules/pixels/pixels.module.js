"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PixelsModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const pixels_controller_1 = require("./pixels.controller");
const pixels_service_1 = require("./pixels.service");
const pixel_entity_1 = require("../../entities/pixel.entity");
const team_user_entity_1 = require("../../entities/team-user.entity");
const websites_module_1 = require("../websites/websites.module");
const send_module_1 = require("../send/send.module");
let PixelsModule = class PixelsModule {
};
exports.PixelsModule = PixelsModule;
exports.PixelsModule = PixelsModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([pixel_entity_1.Pixel, team_user_entity_1.TeamUser]),
            websites_module_1.WebsitesModule,
            send_module_1.SendModule,
        ],
        controllers: [pixels_controller_1.PixelsController],
        providers: [pixels_service_1.PixelsService],
        exports: [pixels_service_1.PixelsService],
    })
], PixelsModule);
//# sourceMappingURL=pixels.module.js.map