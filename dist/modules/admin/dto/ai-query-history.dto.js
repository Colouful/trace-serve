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
exports.UpdateQueryHistoryTitleDto = exports.SaveQueryHistoryDto = exports.CreateQueryHistoryDetailDto = exports.CreateQueryHistoryDto = void 0;
const class_validator_1 = require("class-validator");
const swagger_1 = require("@nestjs/swagger");
class CreateQueryHistoryDto {
}
exports.CreateQueryHistoryDto = CreateQueryHistoryDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: '网站ID' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateQueryHistoryDto.prototype, "websiteId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '用户ID' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateQueryHistoryDto.prototype, "userId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '会话ID，同一对话内多轮共用', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateQueryHistoryDto.prototype, "sessionId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '查询标题', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateQueryHistoryDto.prototype, "title", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '用户问题' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateQueryHistoryDto.prototype, "question", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'SQL预览', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateQueryHistoryDto.prototype, "sqlPreview", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '结果数量' }),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], CreateQueryHistoryDto.prototype, "resultCount", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '执行时间(ms)' }),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], CreateQueryHistoryDto.prototype, "executionTime", void 0);
class CreateQueryHistoryDetailDto {
}
exports.CreateQueryHistoryDetailDto = CreateQueryHistoryDetailDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: '查询类型' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateQueryHistoryDetailDto.prototype, "queryType", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'SQL语句' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateQueryHistoryDetailDto.prototype, "sqlStatement", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'SQL说明', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateQueryHistoryDetailDto.prototype, "sqlExplanation", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '查询参数', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsObject)(),
    __metadata("design:type", Object)
], CreateQueryHistoryDetailDto.prototype, "parameters", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '结果摘要', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsObject)(),
    __metadata("design:type", Object)
], CreateQueryHistoryDetailDto.prototype, "resultSummary", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'AI洞察', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateQueryHistoryDetailDto.prototype, "aiInsights", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '错误信息', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateQueryHistoryDetailDto.prototype, "errorMessage", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '执行状态', enum: ['success', 'failed', 'timeout'] }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateQueryHistoryDetailDto.prototype, "status", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '执行时间(ms)' }),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], CreateQueryHistoryDetailDto.prototype, "executionTime", void 0);
class SaveQueryHistoryDto {
}
exports.SaveQueryHistoryDto = SaveQueryHistoryDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: '历史记录主表数据' }),
    __metadata("design:type", CreateQueryHistoryDto)
], SaveQueryHistoryDto.prototype, "history", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '历史记录详情数据' }),
    __metadata("design:type", CreateQueryHistoryDetailDto)
], SaveQueryHistoryDto.prototype, "detail", void 0);
class UpdateQueryHistoryTitleDto {
}
exports.UpdateQueryHistoryTitleDto = UpdateQueryHistoryTitleDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: '查询标题' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateQueryHistoryTitleDto.prototype, "title", void 0);
//# sourceMappingURL=ai-query-history.dto.js.map