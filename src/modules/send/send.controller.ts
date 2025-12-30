import { Controller, Post, Get, Body, Req, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { Request } from 'express';
import { SendService } from './send.service';
import { SendEventDto } from './dto/send-event.dto';

@ApiTags('数据上报')
@Controller('send')
export class SendController {
  constructor(private readonly sendService: SendService) {}

  @ApiOperation({ summary: '数据上报接口' })
  @Post()
  async send(@Body() sendEventDto: SendEventDto, @Req() request: Request) {
    return this.sendService.sendEvent(sendEventDto, request);
  }
}

@ApiTags('心跳')
@Controller('heartbeat')
export class HeartbeatController {
  @ApiOperation({ summary: '心跳检测' })
  @Get()
  async heartbeat() {
    return { ok: true };
  }
}

