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
exports.HeartbeatController = exports.SendController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const send_service_1 = require("./send.service");
const send_event_dto_1 = require("./dto/send-event.dto");
let SendController = class SendController {
    constructor(sendService) {
        this.sendService = sendService;
    }
    async send(sendEventDto, request) {
        return this.sendService.sendEvent(sendEventDto, request);
    }
};
exports.SendController = SendController;
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '数据上报接口' }),
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [send_event_dto_1.SendEventDto, Object]),
    __metadata("design:returntype", Promise)
], SendController.prototype, "send", null);
exports.SendController = SendController = __decorate([
    (0, swagger_1.ApiTags)('数据上报'),
    (0, common_1.Controller)('send'),
    __metadata("design:paramtypes", [send_service_1.SendService])
], SendController);
let HeartbeatController = class HeartbeatController {
    async heartbeat() {
        return { ok: true };
    }
};
exports.HeartbeatController = HeartbeatController;
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '心跳检测' }),
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], HeartbeatController.prototype, "heartbeat", null);
exports.HeartbeatController = HeartbeatController = __decorate([
    (0, swagger_1.ApiTags)('心跳'),
    (0, common_1.Controller)('heartbeat')
], HeartbeatController);
//# sourceMappingURL=send.controller.js.map