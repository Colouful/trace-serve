"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TelemetryAiDevModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const ai_dev_telemetry_event_entity_1 = require("../../entities/ai-dev-telemetry-event.entity");
const telemetry_ai_dev_controller_1 = require("./telemetry-ai-dev.controller");
const telemetry_ai_dev_service_1 = require("./telemetry-ai-dev.service");
let TelemetryAiDevModule = class TelemetryAiDevModule {
};
exports.TelemetryAiDevModule = TelemetryAiDevModule;
exports.TelemetryAiDevModule = TelemetryAiDevModule = __decorate([
    (0, common_1.Module)({
        imports: [typeorm_1.TypeOrmModule.forFeature([ai_dev_telemetry_event_entity_1.AiDevTelemetryEvent])],
        controllers: [telemetry_ai_dev_controller_1.TelemetryAiDevController],
        providers: [telemetry_ai_dev_service_1.TelemetryAiDevService],
    })
], TelemetryAiDevModule);
//# sourceMappingURL=telemetry-ai-dev.module.js.map