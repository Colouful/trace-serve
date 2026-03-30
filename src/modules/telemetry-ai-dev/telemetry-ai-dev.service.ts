import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { plainToInstance } from 'class-transformer';
import { validateSync, ValidationError } from 'class-validator';
import * as crypto from 'crypto';
import { AiDevTelemetryEvent } from '../../entities/ai-dev-telemetry-event.entity';
import { uuid } from '../../common/utils/uuid.util';
import { IngestAiDevTelemetryDto } from './dto/ingest-ai-dev-telemetry.dto';
import { AiDevTelemetryEventItemDto } from './dto/ai-dev-telemetry-event-item.dto';
import {
  AI_DEV_TELEMETRY_MAX_JSON_BYTES,
  deriveTelemetryLayer,
} from './telemetry-ai-dev.constants';
import {
  sanitizeTelemetryRootObject,
  withinJsonBudget,
} from './telemetry-ai-dev-sanitize.util';

export type TelemetryIngestRowResult =
  | { index: number; status: 'ok'; id: string }
  | { index: number; status: 'error'; errorMessage: string };

export interface TelemetryIngestResult {
  accepted: number;
  rejected: number;
  results: TelemetryIngestRowResult[];
}

function sha256Hex(value: string): string {
  return crypto.createHash('sha256').update(value, 'utf8').digest('hex');
}

function pick(
  raw: Record<string, unknown>,
  camel: string,
  snake: string,
): unknown {
  if (raw[camel] !== undefined && raw[camel] !== null) {
    return raw[camel];
  }
  if (raw[snake] !== undefined && raw[snake] !== null) {
    return raw[snake];
  }
  return undefined;
}

function normalizeRawEvent(
  raw: Record<string, unknown>,
): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  const en = pick(raw, 'eventName', 'event_name');
  if (en !== undefined) {
    out.eventName = en;
  }
  const ct = pick(raw, 'clientTs', 'client_ts');
  if (ct !== undefined && ct !== null && ct !== '') {
    out.clientTs = Number(ct);
  }
  const iid = pick(raw, 'installationId', 'installation_id');
  if (iid !== undefined) {
    out.installationId = iid;
  }
  const sid = pick(raw, 'sessionId', 'session_id');
  if (sid !== undefined) {
    out.sessionId = sid;
  }
  const tn = pick(raw, 'toolName', 'tool_name');
  if (tn !== undefined) {
    out.toolName = tn;
  }
  const tv = pick(raw, 'toolVersion', 'tool_version');
  if (tv !== undefined) {
    out.toolVersion = tv;
  }
  const dm = pick(raw, 'durationMs', 'duration_ms');
  if (dm !== undefined && dm !== null && dm !== '') {
    out.durationMs = Number(dm);
  }
  const su = raw.success;
  if (su !== undefined && su !== null && su !== '') {
    if (typeof su === 'boolean') {
      out.success = su ? 1 : 0;
    } else {
      out.success = Number(su);
    }
  }
  if (raw.properties !== undefined) {
    out.properties = raw.properties;
  }
  const oj = pick(raw, 'otherJson', 'other_json');
  if (oj !== undefined) {
    out.otherJson = oj;
  }
  const acs = pick(raw, 'allowCodeSample', 'allow_code_sample');
  if (acs !== undefined && acs !== null && acs !== '') {
    if (typeof acs === 'boolean') {
      out.allowCodeSample = acs ? 1 : 0;
    } else {
      out.allowCodeSample = Number(acs);
    }
  }
  const csh = pick(raw, 'codeSampleHash', 'code_sample_hash');
  if (csh !== undefined) {
    out.codeSampleHash = csh;
  }
  return out;
}

function flattenValidationErrors(errors: ValidationError[]): string {
  const parts: string[] = [];
  for (const e of errors) {
    if (e.constraints) {
      parts.push(...Object.values(e.constraints));
    }
    if (e.children?.length) {
      parts.push(flattenValidationErrors(e.children));
    }
  }
  return parts.filter(Boolean).join('; ') || '参数校验失败';
}

@Injectable()
export class TelemetryAiDevService {
  constructor(
    @InjectRepository(AiDevTelemetryEvent)
    private readonly repo: Repository<AiDevTelemetryEvent>,
  ) {}

  async ingest(
    dto: IngestAiDevTelemetryDto,
    ingestKeyFromHeader?: string,
  ): Promise<TelemetryIngestResult> {
    const keyRaw =
      (ingestKeyFromHeader && ingestKeyFromHeader.trim()) ||
      (dto.ingestKey && dto.ingestKey.trim()) ||
      '';
    const tenantKeyHash = keyRaw ? sha256Hex(keyRaw) : null;

    const results: TelemetryIngestRowResult[] = [];
    let accepted = 0;
    let rejected = 0;

    for (let index = 0; index < dto.events.length; index++) {
      const rawEl = dto.events[index];
      if (!rawEl || typeof rawEl !== 'object' || Array.isArray(rawEl)) {
        rejected++;
        results.push({
          index,
          status: 'error',
          errorMessage: '单条事件须为对象',
        });
        continue;
      }

      const normalized = normalizeRawEvent(rawEl as Record<string, unknown>);
      const inst = plainToInstance(AiDevTelemetryEventItemDto, normalized, {
        enableImplicitConversion: true,
      });
      const errs = validateSync(inst, {
        whitelist: true,
        forbidNonWhitelisted: false,
      });
      if (errs.length) {
        rejected++;
        results.push({
          index,
          status: 'error',
          errorMessage: flattenValidationErrors(errs),
        });
        continue;
      }

      const properties = sanitizeTelemetryRootObject(inst.properties);
      const otherJson = sanitizeTelemetryRootObject(inst.otherJson);

      if (!withinJsonBudget(properties, otherJson)) {
        rejected++;
        results.push({
          index,
          status: 'error',
          errorMessage: `properties 与 other_json 序列化合计超过 ${AI_DEV_TELEMETRY_MAX_JSON_BYTES} 字节`,
        });
        continue;
      }

      const allow =
        inst.allowCodeSample === 0 || inst.allowCodeSample === 1
          ? inst.allowCodeSample
          : null;
      const codeHash =
        allow === 1 && inst.codeSampleHash
          ? inst.codeSampleHash.substring(0, 64)
          : null;

      const id = uuid();
      const layer = deriveTelemetryLayer(inst.eventName);

      const row = this.repo.create({
        id,
        clientTs:
          inst.clientTs !== undefined && Number.isFinite(inst.clientTs)
            ? String(Math.trunc(inst.clientTs))
            : null,
        installationId: inst.installationId ?? null,
        sessionId: inst.sessionId ?? null,
        tenantKeyHash,
        eventName: inst.eventName,
        layer,
        toolName: inst.toolName ?? null,
        toolVersion: inst.toolVersion ?? null,
        durationMs:
          inst.durationMs !== undefined && Number.isFinite(inst.durationMs)
            ? Math.trunc(inst.durationMs)
            : null,
        success:
          inst.success === 0 || inst.success === 1 ? inst.success : null,
        properties,
        otherJson,
        allowCodeSample: allow,
        codeSampleHash: codeHash,
      });

      try {
        await this.repo.save(row);
        accepted++;
        results.push({ index, status: 'ok', id });
      } catch (err: unknown) {
        rejected++;
        const msg =
          err instanceof Error ? err.message : '写入数据库失败';
        results.push({ index, status: 'error', errorMessage: msg });
      }
    }

    return { accepted, rejected, results };
  }
}
