import { Controller, Post, Body, Res, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { Response } from 'express';
import { Public } from '../../common/public.decorator';
import { AiDashscopeService } from './ai-dashscope.service';

/**
 * 请求体：OpenAI 兼容格式（百炼 compatible-mode）或旧 v1 格式
 * 文档：https://help.aliyun.com/zh/model-studio/qwen-api-via-openai-chat-completions
 */
export class TextGenerationBodyDto {
  model?: string;
  messages?: Array<{ role: string; content: string }>;
  input?: { messages?: Array<{ role: string; content: string }> };
  parameters?: Record<string, unknown>;
  temperature?: number;
  top_p?: number;
  /** 为 true 时以 SSE 流式返回，降低首字延迟 */
  stream?: boolean;
}

@ApiTags('AI千问代理')
@Controller('ai')
export class AiDashscopeController {
  private readonly logger = new Logger(AiDashscopeController.name);

  constructor(private readonly aiDashscopeService: AiDashscopeService) {}

  /**
   * 千问文本生成代理：调用百炼 OpenAI 兼容接口（compatible-mode），默认模型 qwen3.5-plus。
   * 支持 stream: true 时以 SSE 流式返回，降低首字延迟。
   */
  @Public()
  @ApiOperation({ summary: '千问文本生成（代理，compatible-mode）' })
  @Post('text-generation')
  async textGeneration(
    @Body() body: TextGenerationBodyDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const apiKey = process.env.DASHSCOPE_API_KEY;
    if (!apiKey) {
      throw new HttpException(
        '服务未配置 DASHSCOPE_API_KEY，无法调用千问接口',
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }

    const bodyRecord = body as Record<string, unknown>;
    if (body.stream) {
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');
      res.setHeader('X-Accel-Buffering', 'no');
      res.flushHeaders?.();

      try {
        const stream = this.aiDashscopeService.forwardGenerationStream(
          apiKey,
          bodyRecord,
        );
        const resWithFlush = res as Response & { flush?: () => void };
        for await (const chunk of stream) {
          res.write(`data: ${JSON.stringify(chunk)}\n\n`);
          resWithFlush.flush?.();
        }
        res.write('data: [DONE]\n\n');
      } catch (err: any) {
        const message = err?.message ?? '千问流式请求失败';
        const code = err?.code;
        const cause = err?.cause?.message ?? (typeof err?.cause === 'string' ? err.cause : err?.cause != null ? String(err.cause) : undefined);
        this.logger.error(`千问流式请求失败: ${message} | code=${code ?? '—'} cause=${cause ?? '—'}`);
        console.error('[AiDashscope] 千问流式失败', { message, code, cause });
        res.write(
          `data: ${JSON.stringify({ error: { message, code, cause } })}\n\n`,
        );
      } finally {
        res.end();
      }
      return;
    }

    return this.aiDashscopeService.forwardGeneration(apiKey, bodyRecord);
  }
}
