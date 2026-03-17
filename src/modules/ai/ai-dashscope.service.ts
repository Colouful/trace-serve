import { Injectable, HttpException, HttpStatus, Logger } from '@nestjs/common';
import OpenAI from 'openai';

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

@Injectable()
export class AiDashscopeService {
  private readonly logger = new Logger(AiDashscopeService.name);

  /**
   * 调用百炼 OpenAI 兼容 Chat Completions 接口（compatible-mode），模型默认 qwen3.5-plus。
   * 直连 dashscope，含超时与重试。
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
      const nodeCode = err?.code;
      const nodeCause = err?.cause?.message ?? (typeof err?.cause === 'string' ? err.cause : err?.cause != null ? String(err.cause) : undefined);
      this.logger.error(
        `千问请求失败 ${duration}ms: ${err?.message} | code=${nodeCode ?? '—'} cause=${nodeCause ?? '—'}`,
      );
      console.error('[AiDashscope] 千问请求失败', { message: err?.message, code: nodeCode, cause: nodeCause });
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
   * 用于 stream: true 时由 controller 写入 Response，60s 超时。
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
      const code = err?.code;
      const cause = err?.cause?.message ?? (typeof err?.cause === 'string' ? err.cause : err?.cause != null ? String(err.cause) : undefined);
      this.logger.error(`千问流式失败: ${err?.message} | code=${code ?? '—'} cause=${cause ?? '—'}`);
      console.error('[AiDashscope] 千问流式失败', { message: err?.message, code, cause });
      throw err;
    }
  }
}
