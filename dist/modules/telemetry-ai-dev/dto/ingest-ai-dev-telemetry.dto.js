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
exports.IngestAiDevTelemetryDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
const telemetry_ai_dev_constants_1 = require("../telemetry-ai-dev.constants");
class IngestAiDevTelemetryDto {
}
exports.IngestAiDevTelemetryDto = IngestAiDevTelemetryDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: '团队上报密钥（可选）；也可通过 Header X-Telemetry-Ingest-Key 传递。服务端仅存储 SHA-256。',
        maxLength: 512,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(512),
    __metadata("design:type", String)
], IngestAiDevTelemetryDto.prototype, "ingestKey", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: '事件列表，至少 1 条，最多 ' + telemetry_ai_dev_constants_1.AI_DEV_TELEMETRY_MAX_EVENTS,
        type: 'array',
        items: {
            type: 'object',
            properties: {
                eventName: { type: 'string' },
                event_name: { type: 'string' },
                clientTs: { type: 'number' },
                installationId: { type: 'string' },
                sessionId: { type: 'string' },
                toolName: { type: 'string' },
                toolVersion: { type: 'string' },
                durationMs: { type: 'number' },
                success: { type: 'number', enum: [0, 1] },
                properties: { type: 'object' },
                otherJson: { type: 'object' },
                other_json: { type: 'object' },
                allowCodeSample: { type: 'number', enum: [0, 1] },
                codeSampleHash: { type: 'string' },
            },
        },
        minItems: 1,
        maxItems: telemetry_ai_dev_constants_1.AI_DEV_TELEMETRY_MAX_EVENTS,
    }),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ArrayMinSize)(1),
    (0, class_validator_1.ArrayMaxSize)(telemetry_ai_dev_constants_1.AI_DEV_TELEMETRY_MAX_EVENTS),
    __metadata("design:type", Array)
], IngestAiDevTelemetryDto.prototype, "events", void 0);
//# sourceMappingURL=ingest-ai-dev-telemetry.dto.js.map