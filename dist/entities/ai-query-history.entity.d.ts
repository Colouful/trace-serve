export declare class AiQueryHistory {
    historyId: string;
    websiteId: string;
    userId: string;
    sessionId: string | null;
    title: string;
    question: string | null;
    sqlPreview: string;
    resultCount: number;
    executionTime: number;
    createdAt: Date;
    updatedAt: Date;
    isDeleted: number;
}
