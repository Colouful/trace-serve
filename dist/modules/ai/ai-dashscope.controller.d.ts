import { Response } from 'express';
import { AiDashscopeService } from './ai-dashscope.service';
export declare class TextGenerationBodyDto {
    model?: string;
    messages?: Array<{
        role: string;
        content: string;
    }>;
    input?: {
        messages?: Array<{
            role: string;
            content: string;
        }>;
    };
    parameters?: Record<string, unknown>;
    temperature?: number;
    top_p?: number;
    stream?: boolean;
}
export declare class AiDashscopeController {
    private readonly aiDashscopeService;
    private readonly logger;
    constructor(aiDashscopeService: AiDashscopeService);
    textGeneration(body: TextGenerationBodyDto, res: Response): Promise<import("openai/resources/index").ChatCompletion>;
}
