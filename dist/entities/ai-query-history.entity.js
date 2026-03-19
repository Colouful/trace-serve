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
exports.AiQueryHistory = void 0;
const typeorm_1 = require("typeorm");
let AiQueryHistory = class AiQueryHistory {
};
exports.AiQueryHistory = AiQueryHistory;
__decorate([
    (0, typeorm_1.PrimaryColumn)({ name: 'history_id', type: 'varchar', length: 36, comment: '历史记录ID (UUID)' }),
    __metadata("design:type", String)
], AiQueryHistory.prototype, "historyId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'website_id', type: 'varchar', length: 36, comment: '网站ID' }),
    (0, typeorm_1.Index)(),
    __metadata("design:type", String)
], AiQueryHistory.prototype, "websiteId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'user_id', type: 'varchar', length: 36, comment: '用户ID' }),
    (0, typeorm_1.Index)(),
    __metadata("design:type", String)
], AiQueryHistory.prototype, "userId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'session_id', type: 'varchar', length: 36, nullable: true, comment: '会话ID，同一对话内多轮共用一个UUID' }),
    (0, typeorm_1.Index)(),
    __metadata("design:type", String)
], AiQueryHistory.prototype, "sessionId", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 255, nullable: true, comment: '查询标题' }),
    __metadata("design:type", String)
], AiQueryHistory.prototype, "title", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true, comment: '用户问题' }),
    __metadata("design:type", String)
], AiQueryHistory.prototype, "question", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'sql_preview', type: 'text', nullable: true, comment: 'SQL预览' }),
    __metadata("design:type", String)
], AiQueryHistory.prototype, "sqlPreview", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'result_count', type: 'int', default: 0, comment: '结果数量' }),
    __metadata("design:type", Number)
], AiQueryHistory.prototype, "resultCount", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'execution_time', type: 'int', default: 0, comment: '执行时间(ms)' }),
    __metadata("design:type", Number)
], AiQueryHistory.prototype, "executionTime", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at', type: 'timestamp', comment: '创建时间' }),
    __metadata("design:type", Date)
], AiQueryHistory.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at', type: 'timestamp', comment: '更新时间' }),
    __metadata("design:type", Date)
], AiQueryHistory.prototype, "updatedAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'is_deleted', type: 'tinyint', default: 0, comment: '是否删除 (0:否, 1:是)' }),
    __metadata("design:type", Number)
], AiQueryHistory.prototype, "isDeleted", void 0);
exports.AiQueryHistory = AiQueryHistory = __decorate([
    (0, typeorm_1.Entity)('ai_query_history'),
    (0, typeorm_1.Index)(['websiteId', 'userId', 'createdAt'])
], AiQueryHistory);
//# sourceMappingURL=ai-query-history.entity.js.map