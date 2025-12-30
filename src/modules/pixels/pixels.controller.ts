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
import { PixelsService } from './pixels.service';
import { CreatePixelDto } from './dto/create-pixel.dto';
import { UpdatePixelDto } from './dto/update-pixel.dto';
import { JwtAuthGuard } from '../../core/guard/jwt.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { WebsitesService } from '../websites/websites.service';
import { SendService } from '../send/send.service';
import { Public } from '../../common/public.decorator';

@ApiTags('像素管理')
@Controller('pixels')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class PixelsController {
  constructor(
    private readonly pixelsService: PixelsService,
    private readonly websitesService: WebsitesService,
    private readonly sendService: SendService,
  ) {}

  @ApiOperation({ summary: '像素追踪（公开接口）' })
  @Public()
  @Get('p/:slug')
  async track(
    @Param('slug') slug: string,
    @Req() request: Request,
    @Res() res: Response,
  ) {
    try {
      const pixel = await this.pixelsService.findBySlug(slug);

      // 记录点击事件
      try {
        const fullUrl = `${request.protocol}://${request.get('host')}${request.originalUrl}`;
        const payload = {
          type: 'event',
          payload: {
            pixel: pixel.id,
            url: fullUrl,
            referrer: request.headers.referer || null,
            userAgent: request.headers['user-agent'] || '',
            ip:
              (request.headers['x-forwarded-for'] as string)
                ?.split(',')[0]
                ?.trim() || '',
          },
        };
        await this.sendService.sendEvent(payload as any, request);
      } catch (error) {
        console.error('Failed to log pixel event:', error);
      }

      // 返回 1x1 透明 GIF 图片
      // Base64 编码的 1x1 透明 GIF: R0lGODlhAQABAIAAAP///wAAACH5BAEAAAAALAAAAAABAAEAAAICRAEAOw==
      const image = Buffer.from(
        'R0lGODlhAQABAIAAAP///wAAACH5BAEAAAAALAAAAAABAAEAAAICRAEAOw==',
        'base64',
      );

      res.setHeader('Content-Type', 'image/gif');
      res.setHeader('Content-Length', image.length.toString());
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('Expires', '0');

      return res.send(image);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw error;
    }
  }

  @ApiOperation({ summary: '获取像素列表' })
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
    return this.pixelsService.findAll(
      user.userId,
      page ? Number(page) : 1,
      pageSize ? Number(pageSize) : 20,
      search,
    );
  }

  @ApiOperation({ summary: '获取单个像素信息' })
  @Get(':pixelId')
  async findOne(@Param('pixelId') pixelId: string, @CurrentUser() user?: any) {
    if (!(await this.pixelsService.canViewPixel(user, pixelId))) {
      throw new ForbiddenException();
    }

    return this.pixelsService.findOne(pixelId);
  }

  @ApiOperation({ summary: '创建像素' })
  @Post()
  async create(
    @Body() createPixelDto: CreatePixelDto,
    @CurrentUser() user?: any,
  ) {
    if (
      (createPixelDto.teamId &&
        !(await this.websitesService.canCreateTeamWebsite(
          user,
          createPixelDto.teamId,
        ))) ||
      !(await this.websitesService.canCreateWebsite(user))
    ) {
      throw new ForbiddenException();
    }

    return this.pixelsService.create(createPixelDto, user.userId);
  }

  @ApiOperation({ summary: '更新像素信息' })
  @Post(':pixelId')
  async update(
    @Param('pixelId') pixelId: string,
    @Body() updatePixelDto: UpdatePixelDto,
    @CurrentUser() user?: any,
  ) {
    if (!(await this.pixelsService.canUpdatePixel(user, pixelId))) {
      throw new ForbiddenException();
    }

    return this.pixelsService.update(pixelId, updatePixelDto);
  }

  @ApiOperation({ summary: '删除像素' })
  @Delete(':pixelId')
  async delete(@Param('pixelId') pixelId: string, @CurrentUser() user?: any) {
    if (!(await this.pixelsService.canDeletePixel(user, pixelId))) {
      throw new ForbiddenException();
    }

    await this.pixelsService.delete(pixelId);
    return { message: 'Pixel deleted successfully' };
  }
}
