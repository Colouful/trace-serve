import { Controller, Get, ForbiddenException } from '@nestjs/common';
import { AppService } from './app.service';
import { ApiOperation, ApiTags } from '@nestjs/swagger';

@ApiTags('Root')
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @ApiOperation({ summary: 'Root endpoint - 禁止访问' })
  @Get()
  getHello() {
    throw new ForbiddenException('禁止访问');
  }

  @ApiOperation({ summary: 'Health check endpoint' })
  @Get('health')
  health() {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
    };
  }
}
