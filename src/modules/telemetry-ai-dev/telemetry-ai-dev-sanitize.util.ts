import {
  AI_DEV_TELEMETRY_MAX_DEPTH,
  AI_DEV_TELEMETRY_MAX_JSON_BYTES,
} from './telemetry-ai-dev.constants';

const BLACKLIST_KEYS = new Set(
  [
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
  ].map((k) => k.toLowerCase()),
);

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function sanitizeTelemetryValue(value: unknown, depth: number): unknown {
  if (value === null || value === undefined) {
    return value;
  }
  if (depth > AI_DEV_TELEMETRY_MAX_DEPTH) {
    return undefined;
  }
  if (Array.isArray(value)) {
    const out: unknown[] = [];
    for (const el of value) {
      const s = sanitizeTelemetryValue(el, depth + 1);
      if (s !== undefined) {
        out.push(s);
      }
    }
    return out;
  }
  if (isPlainObject(value)) {
    const out: Record<string, unknown> = {};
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
  if (
    typeof value === 'string' ||
    typeof value === 'number' ||
    typeof value === 'boolean'
  ) {
    return value;
  }
  return undefined;
}

/** 根节点须为 object；否则返回 null（忽略非法根类型）。 */
export function sanitizeTelemetryRootObject(
  value: unknown,
): Record<string, unknown> | null {
  if (value === null || value === undefined) {
    return null;
  }
  if (!isPlainObject(value)) {
    return null;
  }
  const s = sanitizeTelemetryValue(value, 1);
  return isPlainObject(s) ? s : null;
}

export function jsonPayloadByteLength(
  properties: Record<string, unknown> | null,
  other: Record<string, unknown> | null,
): number {
  const p = properties === null ? 'null' : JSON.stringify(properties);
  const o = other === null ? 'null' : JSON.stringify(other);
  return Buffer.byteLength(p, 'utf8') + Buffer.byteLength(o, 'utf8');
}

export function withinJsonBudget(
  properties: Record<string, unknown> | null,
  other: Record<string, unknown> | null,
): boolean {
  return (
    jsonPayloadByteLength(properties, other) <= AI_DEV_TELEMETRY_MAX_JSON_BYTES
  );
}
