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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var AiDashscopeService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AiDashscopeService = void 0;
const common_1 = require("@nestjs/common");
const openai_1 = __importDefault(require("openai"));
const https_proxy_agent_1 = require("https-proxy-agent");
const http = __importStar(require("http"));
const https = __importStar(require("https"));
const stream_1 = require("stream");
const DASHSCOPE_BASE_URL = 'https://dashscope.aliyuncs.com/compatible-mode/v1';
const DEFAULT_MODEL = 'qwen3.5-plus';
const MODEL_ALIAS = {
    'qwen3.5-plus': 'qwen-plus',
};
function resolveModel(model) {
    const name = model || DEFAULT_MODEL;
    return MODEL_ALIAS[name] ?? name;
}
const directHttpAgent = new http.Agent({ keepAlive: true });
const directHttpsAgent = new https.Agent({
    keepAlive: true,
    rejectUnauthorized: true,
});
function buildAgents() {
    const host = process.env.HTTP_PROXY_HOST;
    const port = process.env.HTTP_PROXY_PORT;
    if (host && port) {
        const user = process.env.HTTP_PROXY_USERNAME;
        const pass = process.env.HTTP_PROXY_PASSWORD;
        let proxyUrl = `http://${host}:${port}`;
        if (user != null && user !== '') {
            const encoded = encodeURIComponent(user) +
                ':' +
                (pass != null && pass !== '' ? encodeURIComponent(pass) : '');
            proxyUrl = `http://${encoded}@${host}:${port}`;
        }
        const proxyAgent = new https_proxy_agent_1.HttpsProxyAgent(proxyUrl);
        return { httpAgent: proxyAgent, httpsAgent: proxyAgent };
    }
    return { httpAgent: directHttpAgent, httpsAgent: directHttpsAgent };
}
function createProxyFetch(httpsAgent) {
    return (input, init) => {
        return new Promise((resolve, reject) => {
            const url = typeof input === 'string' ? new URL(input) : input instanceof URL ? input : new URL(input.url);
            const method = (init?.method ?? (input instanceof Request ? input.method : 'GET')).toUpperCase();
            const headers = init?.headers ?? (input instanceof Request ? input.headers : undefined);
            const body = init?.body ?? (input instanceof Request ? input.body : undefined);
            const signal = init?.signal ?? (input instanceof Request ? input.signal : undefined);
            const headerRecord = {};
            if (headers) {
                if (headers instanceof Headers) {
                    headers.forEach((v, k) => { headerRecord[k] = v; });
                }
                else if (Array.isArray(headers)) {
                    headers.forEach(([k, v]) => { headerRecord[k] = String(v); });
                }
                else {
                    Object.assign(headerRecord, headers);
                }
            }
            const isHttps = url.protocol === 'https:';
            const mod = isHttps ? https : http;
            const agent = isHttps ? httpsAgent : httpsAgent;
            const options = {
                hostname: url.hostname,
                port: url.port || (isHttps ? 443 : 80),
                path: url.pathname + url.search,
                method,
                headers: headerRecord,
                agent,
                rejectUnauthorized: isHttps,
            };
            const req = mod.request(options, (res) => {
                const resHeaders = new Headers();
                for (const [k, v] of Object.entries(res.headers)) {
                    if (typeof v === 'string')
                        resHeaders.set(k, v);
                    else if (Array.isArray(v))
                        resHeaders.set(k, v.join(', '));
                }
                const bodyStream = stream_1.Readable.toWeb(res);
                resolve(new Response(bodyStream, {
                    status: res.statusCode ?? 0,
                    statusText: res.statusMessage ?? '',
                    headers: resHeaders,
                }));
            });
            req.on('error', reject);
            if (signal) {
                signal.addEventListener('abort', () => {
                    req.destroy();
                    reject(new DOMException('Aborted', 'AbortError'));
                });
            }
            if (body != null && body !== '') {
                if (typeof body === 'string' || Buffer.isBuffer(body)) {
                    req.write(body);
                    req.end();
                }
                else if (body instanceof ReadableStream) {
                    const nodeStream = stream_1.Readable.fromWeb(body);
                    nodeStream.pipe(req);
                }
                else {
                    req.end();
                }
            }
            else {
                req.end();
            }
        });
    };
}
function toNumber(value) {
    if (value === undefined || value === null)
        return undefined;
    if (typeof value === 'number' && !Number.isNaN(value))
        return value;
    if (typeof value === 'string') {
        const n = parseFloat(value);
        return Number.isNaN(n) ? undefined : n;
    }
    return undefined;
}
function toOpenAIBody(body) {
    const hasInput = body?.input && typeof body.input === 'object' && Array.isArray(body.input.messages);
    if (hasInput) {
        const input = body.input;
        const parameters = body.parameters || {};
        return {
            model: body.model || DEFAULT_MODEL,
            messages: input.messages,
            temperature: toNumber(parameters.temperature),
            top_p: toNumber(parameters.top_p),
            stream: body.stream,
        };
    }
    const messages = body.messages || [];
    return {
        model: body.model || DEFAULT_MODEL,
        messages,
        temperature: toNumber(body.temperature),
        top_p: toNumber(body.top_p),
        stream: body.stream,
    };
}
function getProxyDeniedMessage(err) {
    const status = err?.status ?? err?.response?.status;
    if (status !== 403)
        return null;
    const body = (typeof err?.message === 'string' ? err.message : '') + (typeof err?.error === 'string' ? err.error : '');
    if (body.includes('ERR_ACCESS_DENIED') ||
        (body.includes('Access Denied') && body.includes('squid')) ||
        body.includes('squid.100credit.com')) {
        return '代理拒绝访问千问域名，请联系运维在 Squid 上放行 dashscope.aliyuncs.com';
    }
    return null;
}
let AiDashscopeService = AiDashscopeService_1 = class AiDashscopeService {
    constructor() {
        this.logger = new common_1.Logger(AiDashscopeService_1.name);
        this.agentsCache = null;
        this.proxyFetch = null;
    }
    getClientOptions() {
        const isPreOrProd = process.env.SPEED_ENV === 'pre' || process.env.SPEED_ENV === 'prod';
        const useProxy = isPreOrProd && process.env.HTTP_PROXY_HOST && process.env.HTTP_PROXY_PORT;
        if (useProxy) {
            if (!this.proxyFetch)
                this.proxyFetch = createProxyFetch(this.getAgents().httpsAgent);
            return { fetch: this.proxyFetch };
        }
        return {};
    }
    getAgents() {
        if (!this.agentsCache) {
            this.agentsCache = buildAgents();
            if (process.env.HTTP_PROXY_HOST && process.env.HTTP_PROXY_PORT) {
                this.logger.log('千问使用 HTTP 代理');
            }
        }
        return this.agentsCache;
    }
    async forwardGeneration(apiKey, body) {
        const params = toOpenAIBody(body);
        if (!params.messages?.length) {
            throw new common_1.HttpException('messages 不能为空', common_1.HttpStatus.BAD_REQUEST);
        }
        const client = new openai_1.default({
            apiKey,
            baseURL: DASHSCOPE_BASE_URL,
            timeout: 60000,
            maxRetries: 2,
            ...this.getClientOptions(),
        });
        const startTime = Date.now();
        try {
            const completion = await client.chat.completions.create({
                model: resolveModel(params.model),
                messages: params.messages,
                temperature: params.temperature,
                top_p: params.top_p,
                stream: false,
            });
            const duration = Date.now() - startTime;
            const tokens = completion.usage?.total_tokens;
            this.logger.log(`千问请求完成 ${duration}ms${tokens != null ? ` | tokens: ${tokens}` : ''}`);
            if (duration > 10000) {
                this.logger.warn(`千问请求耗时较长: ${duration}ms`);
            }
            return completion;
        }
        catch (err) {
            const duration = Date.now() - startTime;
            const proxyMsg = getProxyDeniedMessage(err);
            const nodeCode = err?.code;
            const nodeCause = err?.cause?.message ?? (typeof err?.cause === 'string' ? err.cause : err?.cause != null ? String(err.cause) : undefined);
            this.logger.error(`千问请求失败 ${duration}ms: ${proxyMsg ?? err?.message} | code=${nodeCode ?? '—'} cause=${nodeCause ?? '—'}`);
            console.error('[AiDashscope] 千问请求失败', { message: proxyMsg ?? err?.message, code: nodeCode, cause: nodeCause });
            if (proxyMsg) {
                throw new common_1.HttpException({ message: proxyMsg }, common_1.HttpStatus.FORBIDDEN);
            }
            const status = err?.status ?? err?.response?.status;
            const data = err?.error ?? err?.response?.data;
            const message = (data?.error?.message ?? data?.message ?? data?.code ?? err?.message) ||
                '千问服务不可用';
            const code = data?.error?.code ?? data?.code;
            throw new common_1.HttpException({
                message,
                code,
                request_id: data?.request_id,
                debug_code: nodeCode,
                debug_cause: nodeCause,
            }, status && status >= 400 ? status : common_1.HttpStatus.BAD_GATEWAY);
        }
    }
    async *forwardGenerationStream(apiKey, body) {
        const params = toOpenAIBody(body);
        if (!params.messages?.length) {
            throw new common_1.HttpException('messages 不能为空', common_1.HttpStatus.BAD_REQUEST);
        }
        const client = new openai_1.default({
            apiKey,
            baseURL: DASHSCOPE_BASE_URL,
            timeout: 60000,
            maxRetries: 2,
            ...this.getClientOptions(),
        });
        const startTime = Date.now();
        let chunkCount = 0;
        try {
            const stream = await client.chat.completions.create({
                model: resolveModel(params.model),
                messages: params.messages,
                temperature: params.temperature,
                top_p: params.top_p,
                stream: true,
            });
            for await (const chunk of stream) {
                chunkCount++;
                yield chunk;
            }
            const duration = Date.now() - startTime;
            this.logger.log(`千问流式完成 ${duration}ms | chunks: ${chunkCount}`);
        }
        catch (err) {
            const proxyMsg = getProxyDeniedMessage(err);
            const code = err?.code;
            const cause = err?.cause?.message ?? (typeof err?.cause === 'string' ? err.cause : err?.cause != null ? String(err.cause) : undefined);
            this.logger.error(`千问流式失败: ${proxyMsg ?? err?.message} | code=${code ?? '—'} cause=${cause ?? '—'}`);
            console.error('[AiDashscope] 千问流式失败', { message: proxyMsg ?? err?.message, code, cause });
            if (proxyMsg) {
                throw new Error(proxyMsg);
            }
            throw err;
        }
    }
};
exports.AiDashscopeService = AiDashscopeService;
exports.AiDashscopeService = AiDashscopeService = AiDashscopeService_1 = __decorate([
    (0, common_1.Injectable)()
], AiDashscopeService);
//# sourceMappingURL=ai-dashscope.service.js.map