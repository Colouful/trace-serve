import { Repository } from 'typeorm';
import { AiDevTelemetryEvent } from '../../entities/ai-dev-telemetry-event.entity';
import { IngestAiDevTelemetryDto } from './dto/ingest-ai-dev-telemetry.dto';
export type TelemetryIngestRowResult = {
    index: number;
    status: 'ok';
    id: string;
} | {
    index: number;
    status: 'error';
    errorMessage: string;
};
export interface TelemetryIngestResult {
    accepted: number;
    rejected: number;
    results: TelemetryIngestRowResult[];
}
export declare class TelemetryAiDevService {
    private readonly repo;
    constructor(repo: Repository<AiDevTelemetryEvent>);
    ingest(dto: IngestAiDevTelemetryDto, ingestKeyFromHeader?: string): Promise<TelemetryIngestResult>;
}
