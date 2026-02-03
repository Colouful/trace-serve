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
exports.CreateEventParamDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
const class_transformer_1 = require("class-transformer");
class CreateEventParamDto {
}
exports.CreateEventParamDto = CreateEventParamDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: '网站ID', format: 'uuid' }),
    (0, class_transformer_1.Expose)({ name: 'website_id' }),
    (0, class_transformer_1.Transform)(({ value, obj }) => {
        const resolved = value ?? obj.websiteId ?? obj.website_id;
        return resolved === undefined || resolved === null
            ? resolved
            : String(resolved);
    }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateEventParamDto.prototype, "websiteId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '参数Key', maxLength: 128 }),
    (0, class_transformer_1.Expose)({ name: 'param_key' }),
    (0, class_transformer_1.Transform)(({ value, obj }) => value ?? obj.paramKey ?? obj.param_key),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(128),
    __metadata("design:type", String)
], CreateEventParamDto.prototype, "paramKey", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '中文名称', maxLength: 255 }),
    (0, class_transformer_1.Expose)({ name: 'zh_name' }),
    (0, class_transformer_1.Transform)(({ value, obj }) => value ?? obj.zhName ?? obj.zh_name),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(255),
    __metadata("design:type", String)
], CreateEventParamDto.prototype, "zhName", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '英文名称', required: false, maxLength: 255 }),
    (0, class_transformer_1.Expose)({ name: 'en_name' }),
    (0, class_transformer_1.Transform)(({ value, obj }) => value ?? obj.enName ?? obj.en_name),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(255),
    __metadata("design:type", String)
], CreateEventParamDto.prototype, "enName", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '参数描述', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateEventParamDto.prototype, "description", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '参数类型', maxLength: 64 }),
    (0, class_transformer_1.Expose)({ name: 'param_type' }),
    (0, class_transformer_1.Transform)(({ value, obj }) => value ?? obj.paramType ?? obj.param_type),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(64),
    __metadata("design:type", String)
], CreateEventParamDto.prototype, "paramType", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '是否必填', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Transform)(({ value }) => value === true || value === 'true' || value === 1 || value === '1'),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], CreateEventParamDto.prototype, "required", void 0);
//# sourceMappingURL=create-event-param.dto.js.map