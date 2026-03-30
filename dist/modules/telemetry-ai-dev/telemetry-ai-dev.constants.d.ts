export declare const AI_DEV_TELEMETRY_EVENT_NAMES: readonly ["install_started", "install_completed", "package_selected", "flow_selected", "role_selected", "flow_triggered", "role_invoked", "role_handoff", "verification_passed", "verification_failed", "expert_skipped", "usage_summary_generated"];
export type AiDevTelemetryEventName = (typeof AI_DEV_TELEMETRY_EVENT_NAMES)[number];
export declare function deriveTelemetryLayer(eventName: string): string | null;
export declare const AI_DEV_TELEMETRY_MAX_JSON_BYTES: number;
export declare const AI_DEV_TELEMETRY_MAX_EVENTS = 200;
export declare const AI_DEV_TELEMETRY_MAX_DEPTH = 6;
