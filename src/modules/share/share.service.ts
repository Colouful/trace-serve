import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Website } from '../../entities/website.entity';
import { Link } from '../../entities/link.entity';
import { Pixel } from '../../entities/pixel.entity';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class ShareService {
  constructor(
    @InjectRepository(Website)
    private websiteRepository: Repository<Website>,
    @InjectRepository(Link)
    private linkRepository: Repository<Link>,
    @InjectRepository(Pixel)
    private pixelRepository: Repository<Pixel>,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  async getSharedWebsite(shareId: string) {
    // Try website first
    const website = await this.websiteRepository.findOne({
      where: { shareId, deletedAt: null },
    });

    if (website) {
      const token = this.jwtService.sign(
        { websiteId: website.id },
        { expiresIn: '7d' },
      );

      return {
        websiteId: website.id,
        token,
      };
    }

    // Try link
    const link = await this.linkRepository.findOne({
      where: { slug: shareId, deletedAt: null },
    });

    if (link) {
      const token = this.jwtService.sign(
        { linkId: link.id },
        { expiresIn: '7d' },
      );

      return {
        linkId: link.id,
        token,
      };
    }

    // Try pixel
    const pixel = await this.pixelRepository.findOne({
      where: { slug: shareId, deletedAt: null },
    });

    if (pixel) {
      const token = this.jwtService.sign(
        { pixelId: pixel.id },
        { expiresIn: '7d' },
      );

      return {
        pixelId: pixel.id,
        token,
      };
    }

    return null;
  }
}

