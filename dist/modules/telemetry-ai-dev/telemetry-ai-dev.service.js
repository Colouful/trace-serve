"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TelemetryAiDevService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const class_transformer_1 = require("class-transformer");
const class_validator_1 = require("class-validator");
const crypto = __importStar(require("crypto"));
const ai_dev_telemetry_event_entity_1 = require("../../entities/ai-dev-telemetry-event.entity");
const uuid_util_1 = require("../../common/utils/uuid.util");
const ai_dev_telemetry_event_item_dto_1 = require("./dto/ai-dev-telemetry-event-item.dto");
const telemetry_ai_dev_constants_1 = require("./telemetry-ai-dev.constants");
const telemetry_ai_dev_sanitize_util_1 = require("./telemetry-ai-dev-sanitize.util");
function sha256Hex(value) {
    return crypto.createHash('sha256').update(value, 'utf8').digest('hex');
}
function pick(raw, camel, snake) {
    if (raw[camel] !== undefined && raw[camel] !== null) {
        return raw[camel];
    }
    if (raw[snake] !== undefined && raw[snake] !== null) {
        return raw[snake];
    }
    return undefined;
}
function normalizeRawEvent(raw) {
    const out = {};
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
        }
        else {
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
        }
        else {
            out.allowCodeSample = Number(acs);
        }
    }
    const csh = pick(raw, 'codeSampleHash', 'code_sample_hash');
    if (csh !== undefined) {
        out.codeSampleHash = csh;
    }
    return out;
}
function flattenValidationErrors(errors) {
    const parts = [];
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
let TelemetryAiDevService = class TelemetryAiDevService {
    constructor(repo) {
        this.repo = repo;
    }
    async ingest(dto, ingestKeyFromHeader) {
        const keyRaw = (ingestKeyFromHeader && ingestKeyFromHeader.trim()) ||
            (dto.ingestKey && dto.ingestKey.trim()) ||
            '';
        const tenantKeyHash = keyRaw ? sha256Hex(keyRaw) : null;
        const results = [];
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
            const normalized = normalizeRawEvent(rawEl);
            const inst = (0, class_transformer_1.plainToInstance)(ai_dev_telemetry_event_item_dto_1.AiDevTelemetryEventItemDto, normalized, {
                enableImplicitConversion: true,
            });
            const errs = (0, class_validator_1.validateSync)(inst, {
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
            const properties = (0, telemetry_ai_dev_sanitize_util_1.sanitizeTelemetryRootObject)(inst.properties);
            const otherJson = (0, telemetry_ai_dev_sanitize_util_1.sanitizeTelemetryRootObject)(inst.otherJson);
            if (!(0, telemetry_ai_dev_sanitize_util_1.withinJsonBudget)(properties, otherJson)) {
                rejected++;
                results.push({
                    index,
                    status: 'error',
                    errorMessage: `properties 与 other_json 序列化合计超过 ${telemetry_ai_dev_constants_1.AI_DEV_TELEMETRY_MAX_JSON_BYTES} 字节`,
                });
                continue;
            }
            const allow = inst.allowCodeSample === 0 || inst.allowCodeSample === 1
                ? inst.allowCodeSample
                : null;
            const codeHash = allow === 1 && inst.codeSampleHash
                ? inst.codeSampleHash.substring(0, 64)
                : null;
            const id = (0, uuid_util_1.uuid)();
            const layer = (0, telemetry_ai_dev_constants_1.deriveTelemetryLayer)(inst.eventName);
            const row = this.repo.create({
                id,
                clientTs: inst.clientTs !== undefined && Number.isFinite(inst.clientTs)
                    ? String(Math.trunc(inst.clientTs))
                    : null,
                installationId: inst.installationId ?? null,
                sessionId: inst.sessionId ?? null,
                tenantKeyHash,
                eventName: inst.eventName,
                layer,
                toolName: inst.toolName ?? null,
                toolVersion: inst.toolVersion ?? null,
                durationMs: inst.durationMs !== undefined && Number.isFinite(inst.durationMs)
                    ? Math.trunc(inst.durationMs)
                    : null,
                success: inst.success === 0 || inst.success === 1 ? inst.success : null,
                properties,
                otherJson,
                allowCodeSample: allow,
                codeSampleHash: codeHash,
            });
            try {
                await this.repo.save(row);
                accepted++;
                results.push({ index, status: 'ok', id });
            }
            catch (err) {
                rejected++;
                const msg = err instanceof Error ? err.message : '写入数据库失败';
                results.push({ index, status: 'error', errorMessage: msg });
            }
        }
        return { accepted, rejected, results };
    }
};
exports.TelemetryAiDevService = TelemetryAiDevService;
exports.TelemetryAiDevService = TelemetryAiDevService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(ai_dev_telemetry_event_entity_1.AiDevTelemetryEvent)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], TelemetryAiDevService);
//# sourceMappingURL=telemetry-ai-dev.service.js.map