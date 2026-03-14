import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { Public } from '../../common/public.decorator';
import { AiQueryHistoryService } from './ai-query-history.service';
import {
  SaveQueryHistoryDto,
  UpdateQueryHistoryTitleDto,
} from './dto/ai-query-history.dto';

@ApiTags('AI查询历史')
@Controller('ai-query-history')
@Public()
export class AiQueryHistoryController {
  constructor(
    private readonly aiQueryHistoryService: AiQueryHistoryService,
  ) {}

  @ApiOperation({ summary: '保存查询历史' })
  @Post()
  async saveQueryHistory(@Body() dto: SaveQueryHistoryDto) {
    return this.aiQueryHistoryService.saveQueryHistory(
      dto.history,
      dto.detail,
    );
  }

  @ApiOperation({ summary: '获取查询历史列表' })
  @Get()
  async getQueryHistory(
    @Query('websiteId') websiteId: string,
    @Query('userId') userId: string,
    @Query('limit') limit?: string,
  ) {
    const limitNum = limit ? parseInt(limit, 10) : 50;
    return this.aiQueryHistoryService.getQueryHistory(
      websiteId,
      userId,
      limitNum,
    );
  }

  @ApiOperation({ summary: '按会话拉取多轮历史' })
  @Get('session/:sessionId')
  async getHistoryBySession(@Param('sessionId') sessionId: string) {
    return this.aiQueryHistoryService.getHistoryBySession(sessionId);
  }

  @ApiOperation({ summary: '获取查询历史详情' })
  @Get(':historyId/detail')
  async getQueryHistoryDetail(@Param('historyId') historyId: string) {
    return this.aiQueryHistoryService.getQueryHistoryDetail(historyId);
  }

  @ApiOperation({ summary: '删除查询历史' })
  @Delete(':historyId')
  async deleteQueryHistory(@Param('historyId') historyId: string) {
    return this.aiQueryHistoryService.deleteQueryHistory(historyId);
  }

  @ApiOperation({ summary: '更新查询历史标题' })
  @Patch(':historyId')
  async updateQueryHistoryTitle(
    @Param('historyId') historyId: string,
    @Body() dto: UpdateQueryHistoryTitleDto,
  ) {
    return this.aiQueryHistoryService.updateQueryHistoryTitle(
      historyId,
      dto.title,
    );
  }
}
