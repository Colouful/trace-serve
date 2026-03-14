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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AiQueryHistoryController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const public_decorator_1 = require("../../common/public.decorator");
const ai_query_history_service_1 = require("./ai-query-history.service");
const ai_query_history_dto_1 = require("./dto/ai-query-history.dto");
let AiQueryHistoryController = class AiQueryHistoryController {
    constructor(aiQueryHistoryService) {
        this.aiQueryHistoryService = aiQueryHistoryService;
    }
    async saveQueryHistory(dto) {
        return this.aiQueryHistoryService.saveQueryHistory(dto.history, dto.detail);
    }
    async getQueryHistory(websiteId, userId, limit) {
        const limitNum = limit ? parseInt(limit, 10) : 50;
        return this.aiQueryHistoryService.getQueryHistory(websiteId, userId, limitNum);
    }
    async getHistoryBySession(sessionId) {
        return this.aiQueryHistoryService.getHistoryBySession(sessionId);
    }
    async getQueryHistoryDetail(historyId) {
        return this.aiQueryHistoryService.getQueryHistoryDetail(historyId);
    }
    async deleteQueryHistory(historyId) {
        return this.aiQueryHistoryService.deleteQueryHistory(historyId);
    }
    async updateQueryHistoryTitle(historyId, dto) {
        return this.aiQueryHistoryService.updateQueryHistoryTitle(historyId, dto.title);
    }
};
exports.AiQueryHistoryController = AiQueryHistoryController;
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '保存查询历史' }),
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [ai_query_history_dto_1.SaveQueryHistoryDto]),
    __metadata("design:returntype", Promise)
], AiQueryHistoryController.prototype, "saveQueryHistory", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '获取查询历史列表' }),
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)('websiteId')),
    __param(1, (0, common_1.Query)('userId')),
    __param(2, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", Promise)
], AiQueryHistoryController.prototype, "getQueryHistory", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '按会话拉取多轮历史' }),
    (0, common_1.Get)('session/:sessionId'),
    __param(0, (0, common_1.Param)('sessionId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AiQueryHistoryController.prototype, "getHistoryBySession", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '获取查询历史详情' }),
    (0, common_1.Get)(':historyId/detail'),
    __param(0, (0, common_1.Param)('historyId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AiQueryHistoryController.prototype, "getQueryHistoryDetail", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '删除查询历史' }),
    (0, common_1.Delete)(':historyId'),
    __param(0, (0, common_1.Param)('historyId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AiQueryHistoryController.prototype, "deleteQueryHistory", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '更新查询历史标题' }),
    (0, common_1.Patch)(':historyId'),
    __param(0, (0, common_1.Param)('historyId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, ai_query_history_dto_1.UpdateQueryHistoryTitleDto]),
    __metadata("design:returntype", Promise)
], AiQueryHistoryController.prototype, "updateQueryHistoryTitle", null);
exports.AiQueryHistoryController = AiQueryHistoryController = __decorate([
    (0, swagger_1.ApiTags)('AI查询历史'),
    (0, common_1.Controller)('ai-query-history'),
    (0, public_decorator_1.Public)(),
    __metadata("design:paramtypes", [ai_query_history_service_1.AiQueryHistoryService])
], AiQueryHistoryController);
//# sourceMappingURL=ai-query-history.controller.js.map