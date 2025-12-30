import {
  Controller,
  Get,
  Param,
  Query,
  UseGuards,
  ForbiddenException,
} from '@nestjs/common';
import { ApiQuery } from '@nestjs/swagger';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../core/guard/jwt.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { WebsitesService } from '../websites/websites.service';
import { RealtimeService } from './realtime.service';

@ApiTags('实时数据')
@Controller('realtime')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class RealtimeController {
  constructor(
    private readonly realtimeService: RealtimeService,
    private readonly websitesService: WebsitesService,
  ) {}

  @ApiOperation({ summary: '获取实时数据' })
  @ApiQuery({ name: 'startAt', required: false, type: Number })
  @ApiQuery({ name: 'endAt', required: false, type: Number })
  @Get(':websiteId')
  async getRealtimeData(
    @Param('websiteId') websiteId: string,
    @Query('startAt') startAt?: number,
    @Query('endAt') endAt?: number,
    @CurrentUser() user?: any,
  ) {
    if (!(await this.websitesService.canViewWebsite(user, websiteId))) {
      throw new ForbiddenException();
    }

    const startDate = startAt ? new Date(startAt) : undefined;
    const endDate = endAt ? new Date(endAt) : undefined;

    return this.realtimeService.getRealtimeData(websiteId, startDate, endDate);
  }
}
