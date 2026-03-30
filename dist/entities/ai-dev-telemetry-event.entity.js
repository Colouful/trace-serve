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
exports.AiDevTelemetryEvent = void 0;
const typeorm_1 = require("typeorm");
let AiDevTelemetryEvent = class AiDevTelemetryEvent {
};
exports.AiDevTelemetryEvent = AiDevTelemetryEvent;
__decorate([
    (0, typeorm_1.PrimaryColumn)({ name: 'id', type: 'varchar', length: 36 }),
    __metadata("design:type", String)
], AiDevTelemetryEvent.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at', type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], AiDevTelemetryEvent.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'client_ts', type: 'bigint', nullable: true }),
    __metadata("design:type", String)
], AiDevTelemetryEvent.prototype, "clientTs", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'installation_id', type: 'varchar', length: 64, nullable: true }),
    __metadata("design:type", String)
], AiDevTelemetryEvent.prototype, "installationId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'session_id', type: 'varchar', length: 64, nullable: true }),
    __metadata("design:type", String)
], AiDevTelemetryEvent.prototype, "sessionId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'tenant_key_hash', type: 'char', length: 64, nullable: true }),
    __metadata("design:type", String)
], AiDevTelemetryEvent.prototype, "tenantKeyHash", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'event_name', type: 'varchar', length: 64, nullable: true }),
    __metadata("design:type", String)
], AiDevTelemetryEvent.prototype, "eventName", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'layer', type: 'varchar', length: 16, nullable: true }),
    __metadata("design:type", String)
], AiDevTelemetryEvent.prototype, "layer", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'tool_name', type: 'varchar', length: 64, nullable: true }),
    __metadata("design:type", String)
], AiDevTelemetryEvent.prototype, "toolName", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'tool_version', type: 'varchar', length: 32, nullable: true }),
    __metadata("design:type", String)
], AiDevTelemetryEvent.prototype, "toolVersion", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'duration_ms', type: 'int', nullable: true }),
    __metadata("design:type", Number)
], AiDevTelemetryEvent.prototype, "durationMs", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'success', type: 'tinyint', nullable: true }),
    __metadata("design:type", Number)
], AiDevTelemetryEvent.prototype, "success", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'properties', type: 'json', nullable: true }),
    __metadata("design:type", Object)
], AiDevTelemetryEvent.prototype, "properties", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'other_json', type: 'json', nullable: true }),
    __metadata("design:type", Object)
], AiDevTelemetryEvent.prototype, "otherJson", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'allow_code_sample', type: 'tinyint', nullable: true }),
    __metadata("design:type", Number)
], AiDevTelemetryEvent.prototype, "allowCodeSample", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'code_sample_hash', type: 'char', length: 64, nullable: true }),
    __metadata("design:type", String)
], AiDevTelemetryEvent.prototype, "codeSampleHash", void 0);
exports.AiDevTelemetryEvent = AiDevTelemetryEvent = __decorate([
    (0, typeorm_1.Entity)('ai_dev_telemetry_event')
], AiDevTelemetryEvent);
//# sourceMappingURL=ai-dev-telemetry-event.entity.js.map