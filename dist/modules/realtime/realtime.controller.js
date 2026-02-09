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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RealtimeController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const swagger_2 = require("@nestjs/swagger");
const jwt_guard_1 = require("../../core/guard/jwt.guard");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
const websites_service_1 = require("../websites/websites.service");
const realtime_service_1 = require("./realtime.service");
let RealtimeController = class RealtimeController {
    constructor(realtimeService, websitesService) {
        this.realtimeService = realtimeService;
        this.websitesService = websitesService;
    }
    async getRealtimeData(websiteId, startAt, endAt, user) {
        if (!(await this.websitesService.canViewWebsite(user, websiteId))) {
            throw new common_1.ForbiddenException();
        }
        const startDate = startAt ? new Date(startAt) : undefined;
        const endDate = endAt ? new Date(endAt) : undefined;
        return this.realtimeService.getRealtimeData(websiteId, startDate, endDate);
    }
};
exports.RealtimeController = RealtimeController;
__decorate([
    (0, swagger_2.ApiOperation)({ summary: '获取实时数据' }),
    (0, swagger_1.ApiQuery)({ name: 'startAt', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'endAt', required: false, type: Number }),
    (0, common_1.Get)(':websiteId'),
    __param(0, (0, common_1.Param)('websiteId')),
    __param(1, (0, common_1.Query)('startAt')),
    __param(2, (0, common_1.Query)('endAt')),
    __param(3, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number, Number, Object]),
    __metadata("design:returntype", Promise)
], RealtimeController.prototype, "getRealtimeData", null);
exports.RealtimeController = RealtimeController = __decorate([
    (0, swagger_2.ApiTags)('实时数据'),
    (0, common_1.Controller)('realtime'),
    (0, common_1.UseGuards)(jwt_guard_1.JwtAuthGuard),
    (0, swagger_2.ApiBearerAuth)(),
    __metadata("design:paramtypes", [realtime_service_1.RealtimeService,
        websites_service_1.WebsitesService])
], RealtimeController);
//# sourceMappingURL=realtime.controller.js.map