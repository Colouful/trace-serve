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
exports.AiQueryHistoryDetail = void 0;
const typeorm_1 = require("typeorm");
let AiQueryHistoryDetail = class AiQueryHistoryDetail {
};
exports.AiQueryHistoryDetail = AiQueryHistoryDetail;
__decorate([
    (0, typeorm_1.PrimaryColumn)({ name: 'detail_id', type: 'varchar', length: 36, comment: '详情ID (UUID)' }),
    __metadata("design:type", String)
], AiQueryHistoryDetail.prototype, "detailId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'history_id', type: 'varchar', length: 36, comment: '历史记录ID' }),
    (0, typeorm_1.Index)(),
    __metadata("design:type", String)
], AiQueryHistoryDetail.prototype, "historyId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'query_type', type: 'varchar', length: 50, comment: '查询类型' }),
    __metadata("design:type", String)
], AiQueryHistoryDetail.prototype, "queryType", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'sql_statement', type: 'text', nullable: true, comment: 'SQL语句' }),
    __metadata("design:type", String)
], AiQueryHistoryDetail.prototype, "sqlStatement", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'sql_explanation', type: 'text', nullable: true, comment: 'SQL说明' }),
    __metadata("design:type", String)
], AiQueryHistoryDetail.prototype, "sqlExplanation", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'json', nullable: true, comment: '查询参数' }),
    __metadata("design:type", Object)
], AiQueryHistoryDetail.prototype, "parameters", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'result_summary', type: 'json', nullable: true, comment: '结果摘要' }),
    __metadata("design:type", Object)
], AiQueryHistoryDetail.prototype, "resultSummary", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'ai_insights', type: 'text', nullable: true, comment: 'AI洞察' }),
    __metadata("design:type", String)
], AiQueryHistoryDetail.prototype, "aiInsights", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'error_message', type: 'text', nullable: true, comment: '错误信息' }),
    __metadata("design:type", String)
], AiQueryHistoryDetail.prototype, "errorMessage", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        length: 20,
        default: 'success',
        comment: '执行状态',
    }),
    __metadata("design:type", String)
], AiQueryHistoryDetail.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'execution_time', type: 'int', default: 0, comment: '执行时间(ms)' }),
    __metadata("design:type", Number)
], AiQueryHistoryDetail.prototype, "executionTime", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at', type: 'timestamp', comment: '创建时间' }),
    __metadata("design:type", Date)
], AiQueryHistoryDetail.prototype, "createdAt", void 0);
exports.AiQueryHistoryDetail = AiQueryHistoryDetail = __decorate([
    (0, typeorm_1.Entity)('ai_query_history_detail'),
    (0, typeorm_1.Index)(['historyId'])
], AiQueryHistoryDetail);
//# sourceMappingURL=ai-query-history-detail.entity.js.map