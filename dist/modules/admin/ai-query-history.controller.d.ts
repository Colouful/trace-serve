import { AiQueryHistoryService } from './ai-query-history.service';
import { SaveQueryHistoryDto, UpdateQueryHistoryTitleDto } from './dto/ai-query-history.dto';
export declare class AiQueryHistoryController {
    private readonly aiQueryHistoryService;
    constructor(aiQueryHistoryService: AiQueryHistoryService);
    saveQueryHistory(dto: SaveQueryHistoryDto): Promise<{
        historyId: string;
        detailId: string;
    }>;
    getQueryHistory(websiteId: string, userId: string, limit?: string): Promise<import("../../entities/ai-query-history.entity").AiQueryHistory[]>;
    getHistoryBySession(sessionId: string): Promise<{
        history: import("../../entities/ai-query-history.entity").AiQueryHistory;
        detail: import("../../entities/ai-query-history-detail.entity").AiQueryHistoryDetail;
    }[]>;
    getQueryHistoryDetail(historyId: string): Promise<import("../../entities/ai-query-history-detail.entity").AiQueryHistoryDetail>;
    deleteQueryHistory(historyId: string): Promise<{
        success: boolean;
    }>;
    updateQueryHistoryTitle(historyId: string, dto: UpdateQueryHistoryTitleDto): Promise<{
        success: boolean;
    }>;
}
