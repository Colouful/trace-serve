import { Injectable, HttpException, HttpStatus, Logger } from '@nestjs/common';
import OpenAI from 'openai';
import { HttpsProxyAgent } from 'https-proxy-agent';
import * as http from 'http';
import * as https from 'https';
import { Readable } from 'stream';

const DASHSCOPE_BASE_URL = 'https://dashscope.aliyuncs.com/compatible-mode/v1';
const DEFAULT_MODEL = 'qwen3.5-plus';

/** 模型别名：当主模型不可用/未白名单时回退到兼容模型 */
const MODEL_ALIAS: Record<string, string> = {
  'qwen3.5-plus': 'qwen-plus',
};

function resolveModel(model: string | undefined): string {
  const name = model || DEFAULT_MODEL;
  return MODEL_ALIAS[name] ?? name;
}

/** 直连阿里云，不走系统代理 */
const directHttpAgent = new http.Agent({ keepAlive: true });
const directHttpsAgent = new https.Agent({
  keepAlive: true,
  rejectUnauthorized: true,
});

/**
 * 当配置了 HTTP_PROXY_HOST + HTTP_PROXY_PORT 时返回代理 Agent（预发等环境出网需走代理）；
 * 否则返回直连 Agent。
 */
function buildAgents(): { httpAgent: http.Agent; httpsAgent: https.Agent } {
  const host = process.env.HTTP_PROXY_HOST;
  const port = process.env.HTTP_PROXY_PORT;
  if (host && port) {
    const user = process.env.HTTP_PROXY_USERNAME;
    const pass = process.env.HTTP_PROXY_PASSWORD;
    let proxyUrl = `http://${host}:${port}`;
    if (user != null && user !== '') {
      const encoded =
        encodeURIComponent(user) +
        ':' +
        (pass != null && pass !== '' ? encodeURIComponent(pass) : '');
      proxyUrl = `http://${encoded}@${host}:${port}`;
    }
    const proxyAgent = new HttpsProxyAgent(proxyUrl) as unknown as https.Agent;
    return { httpAgent: proxyAgent as unknown as http.Agent, httpsAgent: proxyAgent };
  }
  return { httpAgent: directHttpAgent, httpsAgent: directHttpsAgent };
}

/**
 * OpenAI SDK 使用 fetch，不支持 httpAgent。当需要走代理时，通过 Node https.request + 代理 Agent 发起请求。
 */
function createProxyFetch(httpsAgent: https.Agent): (input: RequestInfo | URL, init?: RequestInit) => Promise<Response> {
  return (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    return new Promise((resolve, reject) => {
      const url = typeof input === 'string' ? new URL(input) : input instanceof URL ? input : new URL((input as Request).url);
      const method = (init?.method ?? (input instanceof Request ? (input as Request).method : 'GET')).toUpperCase();
      const headers = init?.headers ?? (input instanceof Request ? (input as Request).headers : undefined);
      const body = init?.body ?? (input instanceof Request ? (input as Request).body : undefined);
      const signal = init?.signal ?? (input instanceof Request ? (input as Request).signal : undefined);

      const headerRecord: Record<string, string> = {};
      if (headers) {
        if (headers instanceof Headers) {
          headers.forEach((v, k) => { headerRecord[k] = v; });
        } else if (Array.isArray(headers)) {
          headers.forEach(([k, v]) => { headerRecord[k] = String(v); });
        } else {
          Object.assign(headerRecord, headers);
        }
      }

      const isHttps = url.protocol === 'https:';
      const mod = isHttps ? https : http;
      const agent = isHttps ? httpsAgent : (httpsAgent as unknown as http.Agent);
      const options: https.RequestOptions = {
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
          if (typeof v === 'string') resHeaders.set(k, v);
          else if (Array.isArray(v)) resHeaders.set(k, v.join(', '));
        }
        const bodyStream = Readable.toWeb(res) as unknown as ReadableStream<Uint8Array>;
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
        } else if (body instanceof ReadableStream) {
          const nodeStream = Readable.fromWeb(body as unknown as Parameters<typeof Readable.fromWeb>[0]);
          nodeStream.pipe(req);
        } else {
          req.end();
        }
      } else {
        req.end();
      }
    });
  };
}

/** OpenAI 兼容请求体（百炼 compatible-mode） */
export interface ChatCompletionParams {
  model?: string;
  messages: Array<{ role: string; content: string }>;
  temperature?: number;
  top_p?: number;
  stream?: boolean;
  stream_options?: { include_usage?: boolean };
}

/**
 * 将请求体中的 temperature/top_p 转为 number | undefined，避免字符串透传导致异常。
 */
function toNumber(value: unknown): number | undefined {
  if (value === undefined || value === null) return undefined;
  if (typeof value === 'number' && !Number.isNaN(value)) return value;
  if (typeof value === 'string') {
    const n = parseFloat(value);
    return Number.isNaN(n) ? undefined : n;
  }
  return undefined;
}

/**
 * 将 v1 格式 body 转为 OpenAI 兼容格式（便于兼容旧前端）
 */
function toOpenAIBody(body: Record<string, unknown>): ChatCompletionParams {
  const hasInput = body?.input && typeof body.input === 'object' && Array.isArray((body.input as any).messages);
  if (hasInput) {
    const input = body.input as { messages: Array<{ role: string; content: string }> };
    const parameters = (body.parameters as Record<string, unknown>) || {};
    return {
      model: (body.model as string) || DEFAULT_MODEL,
      messages: input.messages,
      temperature: toNumber(parameters.temperature),
      top_p: toNumber(parameters.top_p),
      stream: body.stream as boolean | undefined,
    };
  }
  const messages = (body.messages as Array<{ role: string; content: string }>) || [];
  return {
    model: (body.model as string) || DEFAULT_MODEL,
    messages,
    temperature: toNumber(body.temperature),
    top_p: toNumber(body.top_p),
    stream: body.stream as boolean | undefined,
  };
}

/** 识别 Squid 代理 403 拒绝访问，返回可读提示，便于运维放行 dashscope.aliyuncs.com */
function getProxyDeniedMessage(err: any): string | null {
  const status = err?.status ?? err?.response?.status;
  if (status !== 403) return null;
  const body = (typeof err?.message === 'string' ? err.message : '') + (typeof err?.error === 'string' ? err.error : '');
  if (
    body.includes('ERR_ACCESS_DENIED') ||
    (body.includes('Access Denied') && body.includes('squid')) ||
    body.includes('squid.100credit.com')
  ) {
    return '代理拒绝访问千问域名，请联系运维在 Squid 上放行 dashscope.aliyuncs.com';
  }
  return null;
}

@Injectable()
export class AiDashscopeService {
  private readonly logger = new Logger(AiDashscopeService.name);
  private agentsCache: { httpAgent: http.Agent; httpsAgent: https.Agent } | null = null;
  private proxyFetch: ((input: RequestInfo | URL, init?: RequestInit) => Promise<Response>) | null = null;

  /** 仅在预发/生产且配置了代理时走代理，本地直连避免超时。 */
  private getClientOptions(): { fetch?: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response> } {
    const isPreOrProd = process.env.SPEED_ENV === 'pre' || process.env.SPEED_ENV === 'prod';
    const useProxy = isPreOrProd && process.env.HTTP_PROXY_HOST && process.env.HTTP_PROXY_PORT;
    if (useProxy) {
      if (!this.proxyFetch) this.proxyFetch = createProxyFetch(this.getAgents().httpsAgent);
      return { fetch: this.proxyFetch };
    }
    return {};
  }

  private getAgents(): { httpAgent: http.Agent; httpsAgent: https.Agent } {
    if (!this.agentsCache) {
      this.agentsCache = buildAgents();
      if (process.env.HTTP_PROXY_HOST && process.env.HTTP_PROXY_PORT) {
        this.logger.log('千问使用 HTTP 代理');
      }
    }
    return this.agentsCache;
  }

  /**
   * 调用百炼 OpenAI 兼容 Chat Completions 接口（compatible-mode），模型默认 qwen3.5-plus。
   * 配置了 HTTP_PROXY_* 时经代理访问，否则直连；含超时与重试。
   */
  async forwardGeneration(
    apiKey: string,
    body: Record<string, unknown>,
  ): Promise<OpenAI.ChatCompletion> {
    const params = toOpenAIBody(body);
    if (!params.messages?.length) {
      throw new HttpException('messages 不能为空', HttpStatus.BAD_REQUEST);
    }

    const client = new OpenAI({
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
        messages: params.messages as OpenAI.ChatCompletionMessageParam[],
        temperature: params.temperature,
        top_p: params.top_p,
        stream: false as const,
      });
      const duration = Date.now() - startTime;
      const tokens = completion.usage?.total_tokens;
      this.logger.log(
        `千问请求完成 ${duration}ms${tokens != null ? ` | tokens: ${tokens}` : ''}`,
      );
      if (duration > 10000) {
        this.logger.warn(`千问请求耗时较长: ${duration}ms`);
      }
      return completion;
    } catch (err: any) {
      const duration = Date.now() - startTime;
      const proxyMsg = getProxyDeniedMessage(err);
      const nodeCode = err?.code;
      const nodeCause = err?.cause?.message ?? (typeof err?.cause === 'string' ? err.cause : err?.cause != null ? String(err.cause) : undefined);
      this.logger.error(
        `千问请求失败 ${duration}ms: ${proxyMsg ?? err?.message} | code=${nodeCode ?? '—'} cause=${nodeCause ?? '—'}`,
      );
      console.error('[AiDashscope] 千问请求失败', { message: proxyMsg ?? err?.message, code: nodeCode, cause: nodeCause });
      if (proxyMsg) {
        throw new HttpException({ message: proxyMsg }, HttpStatus.FORBIDDEN);
      }
      const status = err?.status ?? err?.response?.status;
      const data = err?.error ?? err?.response?.data;
      const message =
        (data?.error?.message ?? data?.message ?? data?.code ?? err?.message) ||
        '千问服务不可用';
      const code = data?.error?.code ?? data?.code;
      throw new HttpException(
        {
          message,
          code,
          request_id: data?.request_id,
          debug_code: nodeCode,
          debug_cause: nodeCause,
        },
        status && status >= 400 ? status : HttpStatus.BAD_GATEWAY,
      );
    }
  }

  /**
   * 流式调用百炼 Chat Completions，返回 OpenAI 兼容的 SSE 块迭代器。
   * 配置了 HTTP_PROXY_* 时经代理访问，否则直连；60s 超时。
   */
  async *forwardGenerationStream(
    apiKey: string,
    body: Record<string, unknown>,
  ): AsyncIterable<OpenAI.ChatCompletionChunk> {
    const params = toOpenAIBody(body);
    if (!params.messages?.length) {
      throw new HttpException('messages 不能为空', HttpStatus.BAD_REQUEST);
    }

    const client = new OpenAI({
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
        messages: params.messages as OpenAI.ChatCompletionMessageParam[],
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
    } catch (err: any) {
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
}
