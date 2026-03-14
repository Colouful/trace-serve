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
exports.AiQueryHistoryService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const uuid_1 = require("uuid");
const ai_query_history_entity_1 = require("../../entities/ai-query-history.entity");
const ai_query_history_detail_entity_1 = require("../../entities/ai-query-history-detail.entity");
let AiQueryHistoryService = class AiQueryHistoryService {
    constructor(historyRepository, detailRepository) {
        this.historyRepository = historyRepository;
        this.detailRepository = detailRepository;
    }
    async saveQueryHistory(historyDto, detailDto) {
        const historyId = (0, uuid_1.v4)();
        const detailId = (0, uuid_1.v4)();
        const history = this.historyRepository.create({
            historyId,
            ...historyDto,
        });
        await this.historyRepository.save(history);
        const detail = this.detailRepository.create({
            detailId,
            historyId,
            ...detailDto,
        });
        await this.detailRepository.save(detail);
        return { historyId, detailId };
    }
    async getQueryHistory(websiteId, userId, limit = 50) {
        return this.historyRepository.find({
            where: {
                websiteId,
                userId,
                isDeleted: 0,
            },
            order: {
                createdAt: 'DESC',
            },
            take: limit,
        });
    }
    async getQueryHistoryDetail(historyId) {
        return this.detailRepository.findOne({
            where: { historyId },
        });
    }
    async getHistoryBySession(sessionId) {
        const histories = await this.historyRepository.find({
            where: { sessionId, isDeleted: 0 },
            order: { createdAt: 'ASC' },
        });
        const result = [];
        for (const h of histories) {
            const detail = await this.detailRepository.findOne({
                where: { historyId: h.historyId },
            });
            if (detail) {
                result.push({ history: h, detail });
            }
        }
        return result;
    }
    async deleteQueryHistory(historyId) {
        await this.historyRepository.update({ historyId }, { isDeleted: 1 });
        return { success: true };
    }
    async updateQueryHistoryTitle(historyId, title) {
        await this.historyRepository.update({ historyId }, { title });
        return { success: true };
    }
};
exports.AiQueryHistoryService = AiQueryHistoryService;
exports.AiQueryHistoryService = AiQueryHistoryService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(ai_query_history_entity_1.AiQueryHistory)),
    __param(1, (0, typeorm_1.InjectRepository)(ai_query_history_detail_entity_1.AiQueryHistoryDetail)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], AiQueryHistoryService);
//# sourceMappingURL=ai-query-history.service.js.map