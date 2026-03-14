export declare class AiQueryHistory {
    historyId: string;
    websiteId: string;
    userId: string;
    sessionId: string | null;
    title: string;
    question: string;
    sqlPreview: string;
    resultCount: number;
    executionTime: number;
    createdAt: Date;
    updatedAt: Date;
    isDeleted: number;
}
