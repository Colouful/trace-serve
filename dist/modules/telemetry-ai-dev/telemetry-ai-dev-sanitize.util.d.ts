export declare function sanitizeTelemetryRootObject(value: unknown): Record<string, unknown> | null;
export declare function jsonPayloadByteLength(properties: Record<string, unknown> | null, other: Record<string, unknown> | null): number;
export declare function withinJsonBudget(properties: Record<string, unknown> | null, other: Record<string, unknown> | null): boolean;
