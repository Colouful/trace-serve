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
import { PixelsService } from './pixels.service';
import { CreatePixelDto } from './dto/create-pixel.dto';
import { UpdatePixelDto } from './dto/update-pixel.dto';
import { JwtAuthGuard } from '../../core/guard/jwt.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { WebsitesService } from '../websites/websites.service';

@ApiTags('像素管理')
@Controller('pixels')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class PixelsController {
  constructor(
    private readonly pixelsService: PixelsService,
    private readonly websitesService: WebsitesService,
  ) {}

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
  async create(@Body() createPixelDto: CreatePixelDto, @CurrentUser() user?: any) {
    if (
      (createPixelDto.teamId &&
        !(await this.websitesService.canCreateTeamWebsite(user, createPixelDto.teamId))) ||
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

