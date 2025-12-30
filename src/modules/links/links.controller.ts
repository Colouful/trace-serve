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
  Res,
  Req,
  NotFoundException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { Response, Request } from 'express';
import { LinksService } from './links.service';
import { CreateLinkDto } from './dto/create-link.dto';
import { UpdateLinkDto } from './dto/update-link.dto';
import { JwtAuthGuard } from '../../core/guard/jwt.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { WebsitesService } from '../websites/websites.service';
import { SendService } from '../send/send.service';
import { Public } from '../../common/public.decorator';

@ApiTags('链接管理')
@Controller('links')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class LinksController {
  constructor(
    private readonly linksService: LinksService,
    private readonly websitesService: WebsitesService,
    private readonly sendService: SendService,
  ) {}

  @ApiOperation({ summary: '链接重定向（公开接口）' })
  @Public()
  @Get('q/:slug')
  async redirect(
    @Param('slug') slug: string,
    @Req() request: Request,
    @Res() res: Response,
  ) {
    try {
      const link = await this.linksService.findBySlug(slug);

      // 记录点击事件
      try {
        const protocol = request.protocol || 'http';
        const host = request.get('host') || '';
        const fullUrl = `${protocol}://${host}${request.originalUrl || request.url}`;

        const payload = {
          type: 'event',
          payload: {
            link: link.id,
            url: fullUrl,
            referrer:
              request.headers.referer || request.headers.referrer || null,
            userAgent: request.headers['user-agent'] || null,
            ip:
              (request.headers['x-forwarded-for'] as string)
                ?.split(',')[0]
                ?.trim() ||
              request.ip ||
              null,
          },
        };
        await this.sendService.sendEvent(payload as any, request);
      } catch (error) {
        // 如果记录事件失败，不影响重定向
        console.error('Failed to log link click event:', error);
      }

      // 重定向到目标 URL
      return res.redirect(302, link.url);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw error;
    }
  }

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
  async create(
    @Body() createLinkDto: CreateLinkDto,
    @CurrentUser() user?: any,
  ) {
    if (
      (createLinkDto.teamId &&
        !(await this.websitesService.canCreateTeamWebsite(
          user,
          createLinkDto.teamId,
        ))) ||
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
