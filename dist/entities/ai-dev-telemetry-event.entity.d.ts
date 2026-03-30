export declare class AiDevTelemetryEvent {
    id: string;
    createdAt: Date;
    clientTs: string | null;
    installationId: string | null;
    sessionId: string | null;
    tenantKeyHash: string | null;
    eventName: string | null;
    layer: string | null;
    toolName: string | null;
    toolVersion: string | null;
    durationMs: number | null;
    success: number | null;
    properties: Record<string, unknown> | null;
    otherJson: Record<string, unknown> | null;
    allowCodeSample: number | null;
    codeSampleHash: string | null;
}
