import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { AI_DEV_TELEMETRY_MAX_EVENTS } from '../telemetry-ai-dev.constants';

/**
 * 顶层上报体：events 为弱类型数组，由服务内逐条 validateSync，以支持部分成功。
 */
export class IngestAiDevTelemetryDto {
  @ApiPropertyOptional({
    description:
      '团队上报密钥（可选）；也可通过 Header X-Telemetry-Ingest-Key 传递。服务端仅存储 SHA-256。',
    maxLength: 512,
  })
  @IsOptional()
  @IsString()
  @MaxLength(512)
  ingestKey?: string;

  @ApiProperty({
    description: '事件列表，至少 1 条，最多 ' + AI_DEV_TELEMETRY_MAX_EVENTS,
    type: 'array',
    items: {
      type: 'object',
      properties: {
        eventName: { type: 'string' },
        event_name: { type: 'string' },
        clientTs: { type: 'number' },
        installationId: { type: 'string' },
        sessionId: { type: 'string' },
        toolName: { type: 'string' },
        toolVersion: { type: 'string' },
        durationMs: { type: 'number' },
        success: { type: 'number', enum: [0, 1] },
        properties: { type: 'object' },
        otherJson: { type: 'object' },
        other_json: { type: 'object' },
        allowCodeSample: { type: 'number', enum: [0, 1] },
        codeSampleHash: { type: 'string' },
      },
    },
    minItems: 1,
    maxItems: AI_DEV_TELEMETRY_MAX_EVENTS,
  })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(AI_DEV_TELEMETRY_MAX_EVENTS)
  events: Record<string, unknown>[];
}
