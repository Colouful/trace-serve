import { Controller, Post, Body, Request } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { BatchService } from './batch.service';
import { SendEventDto } from '../send/dto/send-event.dto';

@ApiTags('批量操作')
@Controller('batch')
export class BatchController {
  constructor(private readonly batchService: BatchService) {}

  @ApiOperation({ summary: '批量数据上报' })
  @Post()
  async batch(@Body() events: SendEventDto[], @Request() request: Request) {
    return this.batchService.processBatch(events, request);
  }
}

