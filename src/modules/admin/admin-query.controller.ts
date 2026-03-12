import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiHeader } from '@nestjs/swagger';
import { Public } from '../../common/public.decorator';
import { AdhocQueryDto } from './dto/adhoc-query.dto';
import { AdminQueryService } from './admin-query.service';
import { AdhocQueryKeyGuard } from './guards/adhoc-query-key.guard';

@ApiTags('即席查询')
@Controller('admin/query')
@Public()
@UseGuards(AdhocQueryKeyGuard)
export class AdminQueryController {
  constructor(private readonly adminQueryService: AdminQueryService) {}

  @ApiOperation({ summary: '执行即席查询（仅 SELECT，密钥鉴权，脱离登录）' })
  @ApiHeader({
    name: 'X-Adhoc-Query-Key',
    description: '即席查询密钥，与环境变量 ADHOC_QUERY_SECRET 一致',
    required: true,
  })
  @Post()
  async execute(@Body() dto: AdhocQueryDto) {
    return this.adminQueryService.executeQuery(
      dto.query,
      dto.pageNum,
      dto.pageSize,
    );
  }
}
