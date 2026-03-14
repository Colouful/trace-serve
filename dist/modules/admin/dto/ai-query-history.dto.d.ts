export declare class CreateQueryHistoryDto {
    websiteId: string;
    userId: string;
    sessionId?: string;
    title?: string;
    question: string;
    sqlPreview?: string;
    resultCount: number;
    executionTime: number;
}
export declare class CreateQueryHistoryDetailDto {
    queryType: string;
    sqlStatement: string;
    sqlExplanation?: string;
    parameters?: any;
    resultSummary?: any;
    aiInsights?: string;
    errorMessage?: string;
    status: string;
    executionTime: number;
}
export declare class SaveQueryHistoryDto {
    history: CreateQueryHistoryDto;
    detail: CreateQueryHistoryDetailDto;
}
export declare class UpdateQueryHistoryTitleDto {
    title: string;
}
