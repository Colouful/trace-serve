import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  ForbiddenException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { SegmentsService } from './segments.service';
import { CreateSegmentDto } from './dto/create-segment.dto';
import { UpdateSegmentDto } from './dto/update-segment.dto';
import { JwtAuthGuard } from '../../core/guard/jwt.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { WebsitesService } from '../websites/websites.service';

@ApiTags('分段管理')
@Controller('websites/:websiteId/segments')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class SegmentsController {
  constructor(
    private readonly segmentsService: SegmentsService,
    private readonly websitesService: WebsitesService,
  ) {}

  @ApiOperation({ summary: '获取分段列表' })
  @Get()
  @ApiQuery({ name: 'type', required: false, type: String })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'pageSize', required: false, type: Number })
  @ApiQuery({ name: 'search', required: false, type: String })
  async findAll(
    @Param('websiteId') websiteId: string,
    @Query('type') type?: string,
    @Query('page') page?: number,
    @Query('pageSize') pageSize?: number,
    @Query('search') search?: string,
    @CurrentUser() user?: any,
  ) {
    if (!(await this.websitesService.canViewWebsite(user, websiteId))) {
      throw new ForbiddenException();
    }

    return this.segmentsService.findAll(
      websiteId,
      type,
      page ? Number(page) : 1,
      pageSize ? Number(pageSize) : 20,
      search,
    );
  }

  @ApiOperation({ summary: '获取单个分段' })
  @Get(':segmentId')
  async findOne(
    @Param('websiteId') websiteId: string,
    @Param('segmentId') segmentId: string,
    @CurrentUser() user?: any,
  ) {
    if (!(await this.websitesService.canViewWebsite(user, websiteId))) {
      throw new ForbiddenException();
    }

    return this.segmentsService.findOne(segmentId);
  }

  @ApiOperation({ summary: '更新分段（POST方法）' })
  @Post(':segmentId')
  async updatePost(
    @Param('websiteId') websiteId: string,
    @Param('segmentId') segmentId: string,
    @Body() updateSegmentDto: UpdateSegmentDto,
    @CurrentUser() user?: any,
  ) {
    if (!(await this.websitesService.canUpdateWebsite(user, websiteId))) {
      throw new ForbiddenException();
    }

    return this.segmentsService.update(segmentId, updateSegmentDto);
  }

  @ApiOperation({ summary: '更新分段' })
  @Put(':segmentId')
  async update(
    @Param('websiteId') websiteId: string,
    @Param('segmentId') segmentId: string,
    @Body() updateSegmentDto: UpdateSegmentDto,
    @CurrentUser() user?: any,
  ) {
    if (!(await this.websitesService.canUpdateWebsite(user, websiteId))) {
      throw new ForbiddenException();
    }

    return this.segmentsService.update(segmentId, updateSegmentDto);
  }

  @ApiOperation({ summary: '创建分段' })
  @Post()
  async create(
    @Param('websiteId') websiteId: string,
    @Body() createSegmentDto: CreateSegmentDto,
    @CurrentUser() user?: any,
  ) {
    if (!(await this.websitesService.canUpdateWebsite(user, websiteId))) {
      throw new ForbiddenException();
    }

    return this.segmentsService.create(createSegmentDto, websiteId);
  }

  @ApiOperation({ summary: '删除分段' })
  @Delete(':segmentId')
  async remove(
    @Param('websiteId') websiteId: string,
    @Param('segmentId') segmentId: string,
    @CurrentUser() user?: any,
  ) {
    if (!(await this.websitesService.canDeleteWebsite(user, websiteId))) {
      throw new ForbiddenException();
    }

    await this.segmentsService.remove(segmentId);
    return { success: true };
  }
}
