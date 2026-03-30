export const AI_DEV_TELEMETRY_EVENT_NAMES = [
  'install_started',
  'install_completed',
  'package_selected',
  'flow_selected',
  'role_selected',
  'flow_triggered',
  'role_invoked',
  'role_handoff',
  'verification_passed',
  'verification_failed',
  'expert_skipped',
  'usage_summary_generated',
] as const;

export type AiDevTelemetryEventName =
  (typeof AI_DEV_TELEMETRY_EVENT_NAMES)[number];

const INSTALL_LAYER = new Set<string>([
  'install_started',
  'install_completed',
  'package_selected',
  'flow_selected',
  'role_selected',
  'expert_skipped',
]);

const EXECUTION_LAYER = new Set<string>([
  'flow_triggered',
  'role_invoked',
  'role_handoff',
  'verification_passed',
  'verification_failed',
]);

const EFFECT_LAYER = new Set<string>(['usage_summary_generated']);

export function deriveTelemetryLayer(eventName: string): string | null {
  if (INSTALL_LAYER.has(eventName)) {
    return 'install';
  }
  if (EXECUTION_LAYER.has(eventName)) {
    return 'execution';
  }
  if (EFFECT_LAYER.has(eventName)) {
    return 'effect';
  }
  return null;
}

/** 单条 properties + other_json 序列化后合计上限（字节，UTF-8） */
export const AI_DEV_TELEMETRY_MAX_JSON_BYTES = 16 * 1024;

/** 单次请求最多事件条数 */
export const AI_DEV_TELEMETRY_MAX_EVENTS = 200;

/** JSON 对象最大深度（根为 1） */
export const AI_DEV_TELEMETRY_MAX_DEPTH = 6;
