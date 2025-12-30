import { Controller, Get, Param, NotFoundException } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { ShareService } from './share.service';

@ApiTags('分享')
@Controller('share')
export class ShareController {
  constructor(private readonly shareService: ShareService) {}

  @ApiOperation({ summary: '获取分享数据' })
  @Get(':shareId')
  async getShareData(@Param('shareId') shareId: string) {
    const result = await this.shareService.getSharedWebsite(shareId);

    if (!result) {
      throw new NotFoundException('Share not found');
    }

    return result;
  }
}

