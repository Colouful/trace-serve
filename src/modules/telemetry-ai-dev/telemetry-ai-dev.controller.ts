import { Body, Controller, Headers, Post } from '@nestjs/common';
import {
  ApiBody,
  ApiHeader,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { Public } from '../../common/public.decorator';
import { TelemetryAiDevService } from './telemetry-ai-dev.service';
import { IngestAiDevTelemetryDto } from './dto/ingest-ai-dev-telemetry.dto';
import { AI_DEV_TELEMETRY_MAX_EVENTS } from './telemetry-ai-dev.constants';

@ApiTags('AI开发可观测')
@Controller('telemetry/ai-dev')
export class TelemetryAiDevController {
  constructor(private readonly telemetryAiDevService: TelemetryAiDevService) {}

  @Public()
  @Post('events')
  @Throttle({ default: { limit: 120, ttl: 60000 } })
  @ApiOperation({
    summary: 'AI 开发可观测事件批量上报',
    description: `body.events 为数组，至少 1 条，最多 ${AI_DEV_TELEMETRY_MAX_EVENTS} 条；逐条校验，部分失败不影响其余入库。`,
  })
  @ApiHeader({
    name: 'X-Telemetry-Ingest-Key',
    required: false,
    description: '可选团队上报密钥；也可放在 body.ingestKey。服务端仅存储 SHA-256。',
  })
  @ApiBody({ type: IngestAiDevTelemetryDto })
  async ingestEvents(
    @Body() dto: IngestAiDevTelemetryDto,
    @Headers('x-telemetry-ingest-key') headerIngestKey?: string,
  ) {
    return this.telemetryAiDevService.ingest(dto, headerIngestKey);
  }
}
