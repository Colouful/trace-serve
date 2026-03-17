import OpenAI from 'openai';
export interface ChatCompletionParams {
    model?: string;
    messages: Array<{
        role: string;
        content: string;
    }>;
    temperature?: number;
    top_p?: number;
    stream?: boolean;
    stream_options?: {
        include_usage?: boolean;
    };
}
export declare class AiDashscopeService {
    private readonly logger;
    private agentsCache;
    private proxyFetch;
    private getClientOptions;
    private getAgents;
    forwardGeneration(apiKey: string, body: Record<string, unknown>): Promise<OpenAI.ChatCompletion>;
    forwardGenerationStream(apiKey: string, body: Record<string, unknown>): AsyncIterable<OpenAI.ChatCompletionChunk>;
}
