import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import { JwtAuthGuard } from '../../core/guard/jwt.guard';

@ApiTags('配置')
@Controller('config')
@UseGuards(JwtAuthGuard)
export class ConfigController {
  constructor(private configService: ConfigService) {}

  @ApiOperation({ summary: '获取系统配置' })
  @Get()
  getConfig() {
    return {
      cloudMode: !!this.configService.get('CLOUD_MODE'),
      faviconUrl: this.configService.get('FAVICON_URL'),
      linksUrl: this.configService.get('LINKS_URL'),
      pixelsUrl: this.configService.get('PIXELS_URL'),
      privateMode: !!this.configService.get('PRIVATE_MODE'),
      telemetryDisabled: !!this.configService.get('DISABLE_TELEMETRY'),
      trackerScriptName: this.configService.get('TRACKER_SCRIPT_NAME'),
      updatesDisabled: !!this.configService.get('DISABLE_UPDATES'),
    };
  }
}
