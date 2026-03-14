import { Repository } from 'typeorm';
import { AiQueryHistory } from '../../entities/ai-query-history.entity';
import { AiQueryHistoryDetail } from '../../entities/ai-query-history-detail.entity';
import { CreateQueryHistoryDto, CreateQueryHistoryDetailDto } from './dto/ai-query-history.dto';
export declare class AiQueryHistoryService {
    private readonly historyRepository;
    private readonly detailRepository;
    constructor(historyRepository: Repository<AiQueryHistory>, detailRepository: Repository<AiQueryHistoryDetail>);
    saveQueryHistory(historyDto: CreateQueryHistoryDto, detailDto: CreateQueryHistoryDetailDto): Promise<{
        historyId: string;
        detailId: string;
    }>;
    getQueryHistory(websiteId: string, userId: string, limit?: number): Promise<AiQueryHistory[]>;
    getQueryHistoryDetail(historyId: string): Promise<AiQueryHistoryDetail>;
    getHistoryBySession(sessionId: string): Promise<Array<{
        history: AiQueryHistory;
        detail: AiQueryHistoryDetail;
    }>>;
    deleteQueryHistory(historyId: string): Promise<{
        success: boolean;
    }>;
    updateQueryHistoryTitle(historyId: string, title: string): Promise<{
        success: boolean;
    }>;
}
