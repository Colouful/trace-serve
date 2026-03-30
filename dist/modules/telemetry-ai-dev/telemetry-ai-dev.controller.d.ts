import { TelemetryAiDevService } from './telemetry-ai-dev.service';
import { IngestAiDevTelemetryDto } from './dto/ingest-ai-dev-telemetry.dto';
export declare class TelemetryAiDevController {
    private readonly telemetryAiDevService;
    constructor(telemetryAiDevService: TelemetryAiDevService);
    ingestEvents(dto: IngestAiDevTelemetryDto, headerIngestKey?: string): Promise<import("./telemetry-ai-dev.service").TelemetryIngestResult>;
}
