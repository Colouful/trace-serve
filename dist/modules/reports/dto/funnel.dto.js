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
exports.FunnelRequestDto = exports.FunnelParametersDto = exports.FunnelStepDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
const class_transformer_1 = require("class-transformer");
class FunnelStepDto {
}
exports.FunnelStepDto = FunnelStepDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: '步骤类型', enum: ['path', 'event'] }),
    (0, class_validator_1.IsEnum)(['path', 'event']),
    __metadata("design:type", String)
], FunnelStepDto.prototype, "type", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '步骤值', example: '/home' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], FunnelStepDto.prototype, "value", void 0);
class FunnelParametersDto {
}
exports.FunnelParametersDto = FunnelParametersDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: '开始日期', type: Date }),
    (0, class_validator_1.IsDate)(),
    (0, class_transformer_1.Type)(() => Date),
    __metadata("design:type", Date)
], FunnelParametersDto.prototype, "startDate", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '结束日期', type: Date }),
    (0, class_validator_1.IsDate)(),
    (0, class_transformer_1.Type)(() => Date),
    __metadata("design:type", Date)
], FunnelParametersDto.prototype, "endDate", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '时间窗口（分钟）', example: 30 }),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], FunnelParametersDto.prototype, "window", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '漏斗步骤', type: [FunnelStepDto] }),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => FunnelStepDto),
    __metadata("design:type", Array)
], FunnelParametersDto.prototype, "steps", void 0);
class FunnelRequestDto {
}
exports.FunnelRequestDto = FunnelRequestDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: '网站ID', format: 'uuid' }),
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], FunnelRequestDto.prototype, "websiteId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '报告参数' }),
    (0, class_validator_1.ValidateNested)(),
    (0, class_transformer_1.Type)(() => FunnelParametersDto),
    __metadata("design:type", FunnelParametersDto)
], FunnelRequestDto.prototype, "parameters", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '过滤条件', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsObject)(),
    __metadata("design:type", Object)
], FunnelRequestDto.prototype, "filters", void 0);
//# sourceMappingURL=funnel.dto.js.map