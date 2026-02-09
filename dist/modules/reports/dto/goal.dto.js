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
exports.GoalRequestDto = exports.GoalParametersDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
const class_transformer_1 = require("class-transformer");
class GoalParametersDto {
}
exports.GoalParametersDto = GoalParametersDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: '开始日期', type: Date }),
    (0, class_validator_1.IsDate)(),
    (0, class_transformer_1.Type)(() => Date),
    __metadata("design:type", Date)
], GoalParametersDto.prototype, "startDate", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '结束日期', type: Date }),
    (0, class_validator_1.IsDate)(),
    (0, class_transformer_1.Type)(() => Date),
    __metadata("design:type", Date)
], GoalParametersDto.prototype, "endDate", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '目标类型', example: 'path' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], GoalParametersDto.prototype, "type", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '目标值', example: '/home' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], GoalParametersDto.prototype, "value", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '操作符', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], GoalParametersDto.prototype, "operator", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '属性', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], GoalParametersDto.prototype, "property", void 0);
class GoalRequestDto {
}
exports.GoalRequestDto = GoalRequestDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: '网站ID', format: 'uuid' }),
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], GoalRequestDto.prototype, "websiteId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '报告参数' }),
    (0, class_validator_1.ValidateNested)(),
    (0, class_transformer_1.Type)(() => GoalParametersDto),
    __metadata("design:type", GoalParametersDto)
], GoalRequestDto.prototype, "parameters", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '过滤条件', required: false }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Object)
], GoalRequestDto.prototype, "filters", void 0);
//# sourceMappingURL=goal.dto.js.map