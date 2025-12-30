import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  ForbiddenException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { LinksService } from './links.service';
import { CreateLinkDto } from './dto/create-link.dto';
import { UpdateLinkDto } from './dto/update-link.dto';
import { JwtAuthGuard } from '../../core/guard/jwt.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { WebsitesService } from '../websites/websites.service';

@ApiTags('链接管理')
@Controller('links')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class LinksController {
  constructor(
    private readonly linksService: LinksService,
    private readonly websitesService: WebsitesService,
  ) {}

  @ApiOperation({ summary: '获取链接列表' })
  @Get()
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'pageSize', required: false, type: Number })
  @ApiQuery({ name: 'search', required: false, type: String })
  async findAll(
    @Query('page') page?: number,
    @Query('pageSize') pageSize?: number,
    @Query('search') search?: string,
    @CurrentUser() user?: any,
  ) {
    return this.linksService.findAll(
      user.userId,
      page ? Number(page) : 1,
      pageSize ? Number(pageSize) : 20,
      search,
    );
  }

  @ApiOperation({ summary: '获取单个链接信息' })
  @Get(':linkId')
  async findOne(@Param('linkId') linkId: string, @CurrentUser() user?: any) {
    if (!(await this.linksService.canViewLink(user, linkId))) {
      throw new ForbiddenException();
    }

    return this.linksService.findOne(linkId);
  }

  @ApiOperation({ summary: '创建链接' })
  @Post()
  async create(@Body() createLinkDto: CreateLinkDto, @CurrentUser() user?: any) {
    if (
      (createLinkDto.teamId &&
        !(await this.websitesService.canCreateTeamWebsite(user, createLinkDto.teamId))) ||
      !(await this.websitesService.canCreateWebsite(user))
    ) {
      throw new ForbiddenException();
    }

    return this.linksService.create(createLinkDto, user.userId);
  }

  @ApiOperation({ summary: '更新链接信息' })
  @Post(':linkId')
  async update(
    @Param('linkId') linkId: string,
    @Body() updateLinkDto: UpdateLinkDto,
    @CurrentUser() user?: any,
  ) {
    if (!(await this.linksService.canUpdateLink(user, linkId))) {
      throw new ForbiddenException();
    }

    return this.linksService.update(linkId, updateLinkDto);
  }

  @ApiOperation({ summary: '删除链接' })
  @Delete(':linkId')
  async delete(@Param('linkId') linkId: string, @CurrentUser() user?: any) {
    if (!(await this.linksService.canDeleteLink(user, linkId))) {
      throw new ForbiddenException();
    }

    await this.linksService.delete(linkId);
    return { message: 'Link deleted successfully' };
  }
}

