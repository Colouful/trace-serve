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
exports.ConfigController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const config_1 = require("@nestjs/config");
const jwt_guard_1 = require("../../core/guard/jwt.guard");
let ConfigController = class ConfigController {
    constructor(configService) {
        this.configService = configService;
    }
    getConfig() {
        return {
            cloudMode: !!this.configService.get('CLOUD_MODE'),
            faviconUrl: this.configService.get('FAVICON_URL'),
            linksUrl: this.configService.get('LINKS_URL'),
            pixelsUrl: this.configService.get('PIXELS_URL'),
            privateMode: !!this.configService.get('PRIVATE_MODE'),
            telemetryDisabled: !!this.configService.get('DISABLE_TELEMETRY'),
            trackerScriptName: this.configService.get('TRACKER_SCRIPT_NAME'),
            updatesDisabled: !!this.configService.get('DISABLE_UPDATES'),
        };
    }
};
exports.ConfigController = ConfigController;
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '获取系统配置' }),
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], ConfigController.prototype, "getConfig", null);
exports.ConfigController = ConfigController = __decorate([
    (0, swagger_1.ApiTags)('配置'),
    (0, common_1.Controller)('config'),
    (0, common_1.UseGuards)(jwt_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [config_1.ConfigService])
], ConfigController);
//# sourceMappingURL=config.controller.js.map