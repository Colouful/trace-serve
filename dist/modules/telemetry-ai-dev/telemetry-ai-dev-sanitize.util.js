"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sanitizeTelemetryRootObject = sanitizeTelemetryRootObject;
exports.jsonPayloadByteLength = jsonPayloadByteLength;
exports.withinJsonBudget = withinJsonBudget;
const telemetry_ai_dev_constants_1 = require("./telemetry-ai-dev.constants");
const BLACKLIST_KEYS = new Set([
    'source',
    'code',
    'snippet',
    'diff',
    'patch',
    'file_content',
    'filecontent',
    'email',
    'phone',
    'name',
    'firstname',
    'lastname',
    'password',
    'token',
    'secret',
    'apikey',
    'api_key',
    'authorization',
].map((k) => k.toLowerCase()));
function isPlainObject(v) {
    return typeof v === 'object' && v !== null && !Array.isArray(v);
}
function sanitizeTelemetryValue(value, depth) {
    if (value === null || value === undefined) {
        return value;
    }
    if (depth > telemetry_ai_dev_constants_1.AI_DEV_TELEMETRY_MAX_DEPTH) {
        return undefined;
    }
    if (Array.isArray(value)) {
        const out = [];
        for (const el of value) {
            const s = sanitizeTelemetryValue(el, depth + 1);
            if (s !== undefined) {
                out.push(s);
            }
        }
        return out;
    }
    if (isPlainObject(value)) {
        const out = {};
        for (const [k, v] of Object.entries(value)) {
            if (BLACKLIST_KEYS.has(k.toLowerCase())) {
                continue;
            }
            const s = sanitizeTelemetryValue(v, depth + 1);
            if (s !== undefined) {
                out[k] = s;
            }
        }
        return out;
    }
    if (typeof value === 'string' ||
        typeof value === 'number' ||
        typeof value === 'boolean') {
        return value;
    }
    return undefined;
}
function sanitizeTelemetryRootObject(value) {
    if (value === null || value === undefined) {
        return null;
    }
    if (!isPlainObject(value)) {
        return null;
    }
    const s = sanitizeTelemetryValue(value, 1);
    return isPlainObject(s) ? s : null;
}
function jsonPayloadByteLength(properties, other) {
    const p = properties === null ? 'null' : JSON.stringify(properties);
    const o = other === null ? 'null' : JSON.stringify(other);
    return Buffer.byteLength(p, 'utf8') + Buffer.byteLength(o, 'utf8');
}
function withinJsonBudget(properties, other) {
    return (jsonPayloadByteLength(properties, other) <= telemetry_ai_dev_constants_1.AI_DEV_TELEMETRY_MAX_JSON_BYTES);
}
//# sourceMappingURL=telemetry-ai-dev-sanitize.util.js.map