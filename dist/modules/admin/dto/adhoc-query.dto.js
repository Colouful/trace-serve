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
exports.AdhocQueryDto = void 0;
const class_validator_1 = require("class-validator");
const class_transformer_1 = require("class-transformer");
const swagger_1 = require("@nestjs/swagger");
class AdhocQueryDto {
}
exports.AdhocQueryDto = AdhocQueryDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'MySQL 查询语句（仅支持 SELECT）', example: 'SELECT 1' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)({ message: 'query 不能为空' }),
    (0, class_validator_1.MaxLength)(10000, { message: 'query 长度不能超过 10000 字符' }),
    __metadata("design:type", String)
], AdhocQueryDto.prototype, "query", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: '页码，从 1 开始；与 pageSize 同时省略时不分页',
        required: false,
        default: 1,
        minimum: 1,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(1, { message: 'pageNum 最小为 1' }),
    __metadata("design:type", Number)
], AdhocQueryDto.prototype, "pageNum", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: '每页条数；与 pageNum 同时省略时不分页',
        required: false,
        default: 20,
        minimum: 1,
        maximum: 500,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(1, { message: 'pageSize 最小为 1' }),
    (0, class_validator_1.Max)(500, { message: 'pageSize 最大为 500' }),
    __metadata("design:type", Number)
], AdhocQueryDto.prototype, "pageSize", void 0);
//# sourceMappingURL=adhoc-query.dto.js.map