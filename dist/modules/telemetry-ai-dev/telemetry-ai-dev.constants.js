"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AI_DEV_TELEMETRY_MAX_DEPTH = exports.AI_DEV_TELEMETRY_MAX_EVENTS = exports.AI_DEV_TELEMETRY_MAX_JSON_BYTES = exports.AI_DEV_TELEMETRY_EVENT_NAMES = void 0;
exports.deriveTelemetryLayer = deriveTelemetryLayer;
exports.AI_DEV_TELEMETRY_EVENT_NAMES = [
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
];
const INSTALL_LAYER = new Set([
    'install_started',
    'install_completed',
    'package_selected',
    'flow_selected',
    'role_selected',
    'expert_skipped',
]);
const EXECUTION_LAYER = new Set([
    'flow_triggered',
    'role_invoked',
    'role_handoff',
    'verification_passed',
    'verification_failed',
]);
const EFFECT_LAYER = new Set(['usage_summary_generated']);
function deriveTelemetryLayer(eventName) {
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
exports.AI_DEV_TELEMETRY_MAX_JSON_BYTES = 16 * 1024;
exports.AI_DEV_TELEMETRY_MAX_EVENTS = 200;
exports.AI_DEV_TELEMETRY_MAX_DEPTH = 6;
//# sourceMappingURL=telemetry-ai-dev.constants.js.map