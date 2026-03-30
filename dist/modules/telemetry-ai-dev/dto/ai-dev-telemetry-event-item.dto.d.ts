export declare class AiDevTelemetryEventItemDto {
    eventName: string;
    clientTs?: number;
    installationId?: string;
    sessionId?: string;
    toolName?: string;
    toolVersion?: string;
    durationMs?: number;
    success?: number;
    properties?: Record<string, unknown>;
    otherJson?: Record<string, unknown>;
    allowCodeSample?: number;
    codeSampleHash?: string;
}
