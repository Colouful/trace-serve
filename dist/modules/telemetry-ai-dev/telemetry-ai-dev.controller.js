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
exports.TelemetryAiDevController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const throttler_1 = require("@nestjs/throttler");
const public_decorator_1 = require("../../common/public.decorator");
const telemetry_ai_dev_service_1 = require("./telemetry-ai-dev.service");
const ingest_ai_dev_telemetry_dto_1 = require("./dto/ingest-ai-dev-telemetry.dto");
const telemetry_ai_dev_constants_1 = require("./telemetry-ai-dev.constants");
let TelemetryAiDevController = class TelemetryAiDevController {
    constructor(telemetryAiDevService) {
        this.telemetryAiDevService = telemetryAiDevService;
    }
    async ingestEvents(dto, headerIngestKey) {
        return this.telemetryAiDevService.ingest(dto, headerIngestKey);
    }
};
exports.TelemetryAiDevController = TelemetryAiDevController;
__decorate([
    (0, public_decorator_1.Public)(),
    (0, common_1.Post)('events'),
    (0, throttler_1.Throttle)({ default: { limit: 120, ttl: 60000 } }),
    (0, swagger_1.ApiOperation)({
        summary: 'AI 开发可观测事件批量上报',
        description: `body.events 为数组，至少 1 条，最多 ${telemetry_ai_dev_constants_1.AI_DEV_TELEMETRY_MAX_EVENTS} 条；逐条校验，部分失败不影响其余入库。`,
    }),
    (0, swagger_1.ApiHeader)({
        name: 'X-Telemetry-Ingest-Key',
        required: false,
        description: '可选团队上报密钥；也可放在 body.ingestKey。服务端仅存储 SHA-256。',
    }),
    (0, swagger_1.ApiBody)({ type: ingest_ai_dev_telemetry_dto_1.IngestAiDevTelemetryDto }),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Headers)('x-telemetry-ingest-key')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [ingest_ai_dev_telemetry_dto_1.IngestAiDevTelemetryDto, String]),
    __metadata("design:returntype", Promise)
], TelemetryAiDevController.prototype, "ingestEvents", null);
exports.TelemetryAiDevController = TelemetryAiDevController = __decorate([
    (0, swagger_1.ApiTags)('AI开发可观测'),
    (0, common_1.Controller)('telemetry/ai-dev'),
    __metadata("design:paramtypes", [telemetry_ai_dev_service_1.TelemetryAiDevService])
], TelemetryAiDevController);
//# sourceMappingURL=telemetry-ai-dev.controller.js.map