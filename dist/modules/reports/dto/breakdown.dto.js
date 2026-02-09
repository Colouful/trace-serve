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
exports.BreakdownRequestDto = exports.BreakdownParametersDto = void 0;
const class_validator_1 = require("class-validator");
class BreakdownParametersDto {
}
exports.BreakdownParametersDto = BreakdownParametersDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Date)
], BreakdownParametersDto.prototype, "startDate", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Date)
], BreakdownParametersDto.prototype, "endDate", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.IsString)({ each: true }),
    __metadata("design:type", Array)
], BreakdownParametersDto.prototype, "fields", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], BreakdownParametersDto.prototype, "timezone", void 0);
class BreakdownRequestDto {
}
exports.BreakdownRequestDto = BreakdownRequestDto;
__decorate([
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], BreakdownRequestDto.prototype, "websiteId", void 0);
__decorate([
    (0, class_validator_1.IsObject)(),
    __metadata("design:type", BreakdownParametersDto)
], BreakdownRequestDto.prototype, "parameters", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsObject)(),
    __metadata("design:type", Object)
], BreakdownRequestDto.prototype, "filters", void 0);
//# sourceMappingURL=breakdown.dto.js.map