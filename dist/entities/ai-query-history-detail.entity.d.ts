export declare class AiQueryHistoryDetail {
    detailId: string;
    historyId: string;
    queryType: string;
    sqlStatement: string | null;
    sqlExplanation: string;
    parameters: any;
    resultSummary: any;
    aiInsights: string;
    errorMessage: string;
    status: string;
    executionTime: number;
    createdAt: Date;
}
