import {
  Controller,
  Get,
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
import { WebsitesService } from '../websites/websites.service';
import { TeamsService } from '../teams/teams.service';
import { JwtAuthGuard } from '../../core/guard/jwt.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('管理员-网站管理')
@Controller('admin/websites')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class AdminWebsitesController {
  constructor(private readonly websitesService: WebsitesService) {}

  @ApiOperation({ summary: '获取所有网站列表（管理员）' })
  @Get()
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'pageSize', required: false, type: Number })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({ name: 'orderBy', required: false, type: String })
  @ApiQuery({ name: 'sortDescending', required: false, type: Boolean })
  async findAll(
    @Query('page') page?: number,
    @Query('pageSize') pageSize?: number,
    @Query('search') search?: string,
    @Query('orderBy') orderBy?: string,
    @Query('sortDescending') sortDescending?: boolean,
    @CurrentUser() user?: any,
  ) {
    if (!(await this.websitesService.canViewAllWebsites(user))) {
      throw new ForbiddenException();
    }

    return this.websitesService.findAllForAdmin(
      page ? Number(page) : 1,
      pageSize ? Number(pageSize) : 20,
      search,
      orderBy || 'createdAt',
      sortDescending !== undefined ? sortDescending === true : true,
    );
  }
}
