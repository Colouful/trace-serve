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
import { ReportsService } from './reports.service';
import { CreateReportDto } from './dto/create-report.dto';
import { UpdateReportDto } from './dto/update-report.dto';
import { BreakdownRequestDto } from './dto/breakdown.dto';
import { GoalRequestDto } from './dto/goal.dto';
import { FunnelRequestDto } from './dto/funnel.dto';
import { JourneyRequestDto } from './dto/journey.dto';
import { JwtAuthGuard } from '../../core/guard/jwt.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { WebsitesService } from '../websites/websites.service';

@ApiTags('报告管理')
@Controller('reports')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ReportsController {
  constructor(
    private readonly reportsService: ReportsService,
    private readonly websitesService: WebsitesService,
  ) {}

  @ApiOperation({ summary: '获取报告列表' })
  @Get()
  @ApiQuery({ name: 'websiteId', required: true, type: String })
  @ApiQuery({ name: 'type', required: false, type: String })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'pageSize', required: false, type: Number })
  @ApiQuery({ name: 'search', required: false, type: String })
  async findAll(
    @Query('websiteId') websiteId: string,
    @Query('type') type?: string,
    @Query('page') page?: number,
    @Query('pageSize') pageSize?: number,
    @Query('search') search?: string,
    @CurrentUser() user?: any,
  ) {
    if (!(await this.websitesService.canViewWebsite(user, websiteId))) {
      throw new ForbiddenException();
    }

    return this.reportsService.findAll(
      websiteId,
      type,
      page ? Number(page) : 1,
      pageSize ? Number(pageSize) : 20,
      search,
    );
  }

  @ApiOperation({ summary: '创建报告' })
  @Post()
  async create(
    @Body() createReportDto: CreateReportDto,
    @CurrentUser() user?: any,
  ) {
    if (
      !(await this.websitesService.canUpdateWebsite(
        user,
        createReportDto.websiteId,
      ))
    ) {
      throw new ForbiddenException();
    }

    return this.reportsService.create(createReportDto, user.userId);
  }

  // 固定路径路由必须在参数路由之前定义，避免路由冲突
  @ApiOperation({ summary: '获取分解报告数据' })
  @Post('breakdown')
  async getBreakdown(
    @Body() breakdownDto: BreakdownRequestDto,
    @CurrentUser() user?: any,
  ) {
    if (
      !(await this.websitesService.canViewWebsite(user, breakdownDto.websiteId))
    ) {
      throw new ForbiddenException();
    }

    return this.reportsService.getBreakdown(
      breakdownDto.websiteId,
      breakdownDto.parameters,
      breakdownDto.filters || {},
    );
  }

  @ApiOperation({ summary: '获取旅程报告数据' })
  @Post('journey')
  async getJourney(
    @Body() reportDto: JourneyRequestDto,
    @CurrentUser() user?: any,
  ) {
    if (
      !(await this.websitesService.canViewWebsite(user, reportDto.websiteId))
    ) {
      throw new ForbiddenException();
    }

    return this.reportsService.getJourney(
      reportDto.websiteId,
      reportDto.parameters,
      reportDto.filters || {},
    );
  }

  @ApiOperation({ summary: '获取归因报告数据' })
  @Post('attribution')
  async getAttribution(
    @Body() reportDto: BreakdownRequestDto,
    @CurrentUser() user?: any,
  ) {
    if (
      !(await this.websitesService.canViewWebsite(user, reportDto.websiteId))
    ) {
      throw new ForbiddenException();
    }

    return this.reportsService.getAttribution(
      reportDto.websiteId,
      reportDto.parameters,
      reportDto.filters || {},
    );
  }

  @ApiOperation({ summary: '获取漏斗报告数据' })
  @Post('funnel')
  async getFunnel(
    @Body() reportDto: FunnelRequestDto,
    @CurrentUser() user?: any,
  ) {
    if (
      !(await this.websitesService.canViewWebsite(user, reportDto.websiteId))
    ) {
      throw new ForbiddenException();
    }

    return this.reportsService.getFunnel(
      reportDto.websiteId,
      reportDto.parameters,
      reportDto.filters || {},
    );
  }

  @ApiOperation({ summary: '获取目标报告数据' })
  @Post('goal')
  async getGoal(@Body() reportDto: GoalRequestDto, @CurrentUser() user?: any) {
    if (
      !(await this.websitesService.canViewWebsite(user, reportDto.websiteId))
    ) {
      throw new ForbiddenException();
    }

    return this.reportsService.getGoal(
      reportDto.websiteId,
      reportDto.parameters,
      reportDto.filters || {},
    );
  }

  @ApiOperation({ summary: '获取收入报告数据' })
  @Post('revenue')
  async getRevenue(
    @Body() reportDto: BreakdownRequestDto,
    @CurrentUser() user?: any,
  ) {
    if (
      !(await this.websitesService.canViewWebsite(user, reportDto.websiteId))
    ) {
      throw new ForbiddenException();
    }

    return this.reportsService.getRevenue(
      reportDto.websiteId,
      reportDto.parameters,
      reportDto.filters || {},
    );
  }

  @ApiOperation({ summary: '获取UTM报告数据' })
  @Post('utm')
  async getUtm(
    @Body() reportDto: BreakdownRequestDto,
    @CurrentUser() user?: any,
  ) {
    if (
      !(await this.websitesService.canViewWebsite(user, reportDto.websiteId))
    ) {
      throw new ForbiddenException();
    }

    return this.reportsService.getUtm(
      reportDto.websiteId,
      reportDto.parameters,
      reportDto.filters || {},
    );
  }

  @ApiOperation({ summary: '获取留存报告数据' })
  @Post('retention')
  async getRetention(
    @Body() reportDto: BreakdownRequestDto,
    @CurrentUser() user?: any,
  ) {
    if (
      !(await this.websitesService.canViewWebsite(user, reportDto.websiteId))
    ) {
      throw new ForbiddenException();
    }

    const result = await this.reportsService.getRetention(
      reportDto.websiteId,
      reportDto.parameters,
      reportDto.filters || {},
    );

    return result;
  }

  @ApiOperation({ summary: '获取单个报告' })
  @Get(':reportId')
  async findOne(
    @Param('reportId') reportId: string,
    @CurrentUser() user?: any,
  ) {
    const report = await this.reportsService.findOne(reportId);

    if (!(await this.websitesService.canViewWebsite(user, report.websiteId))) {
      throw new ForbiddenException();
    }

    return report;
  }

  @ApiOperation({ summary: '更新报告' })
  @Put(':reportId')
  async update(
    @Param('reportId') reportId: string,
    @Body() updateReportDto: UpdateReportDto,
    @CurrentUser() user?: any,
  ) {
    const report = await this.reportsService.findOne(reportId);

    if (
      !(await this.websitesService.canUpdateWebsite(user, report.websiteId))
    ) {
      throw new ForbiddenException();
    }

    return this.reportsService.update(reportId, updateReportDto);
  }

  @ApiOperation({ summary: '更新报告（POST方法，兼容原项目）' })
  @Post(':reportId')
  async updateByPost(
    @Param('reportId') reportId: string,
    @Body() updateReportDto: UpdateReportDto,
    @CurrentUser() user?: any,
  ) {
    const report = await this.reportsService.findOne(reportId);

    if (!report) {
      throw new ForbiddenException('报告不存在');
    }

    // 使用body中的websiteId（如果提供）或report的websiteId进行权限验证
    const websiteId = updateReportDto.websiteId || report.websiteId;

    if (!(await this.websitesService.canUpdateWebsite(user, websiteId))) {
      throw new ForbiddenException();
    }

    return this.reportsService.update(reportId, updateReportDto);
  }

  @ApiOperation({ summary: '删除报告' })
  @Delete(':reportId')
  async remove(@Param('reportId') reportId: string, @CurrentUser() user?: any) {
    const report = await this.reportsService.findOne(reportId);

    if (
      !(await this.websitesService.canDeleteWebsite(user, report.websiteId))
    ) {
      throw new ForbiddenException();
    }

    await this.reportsService.remove(reportId);
    return { success: true };
  }
}
