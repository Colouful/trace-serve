import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Pixel } from '../../entities/pixel.entity';
import { TeamUser } from '../../entities/team-user.entity';
import { uuid } from '../../common/utils/uuid.util';
import { hasPermission } from '../../common/utils/permissions.util';
import { PERMISSIONS } from '../../common/utils/permissions.util';
import { CreatePixelDto } from './dto/create-pixel.dto';
import { UpdatePixelDto } from './dto/update-pixel.dto';

@Injectable()
export class PixelsService {
  constructor(
    @InjectRepository(Pixel)
    private pixelRepository: Repository<Pixel>,
    @InjectRepository(TeamUser)
    private teamUserRepository: Repository<TeamUser>,
  ) {}

  async findAll(
    userId: string,
    page: number = 1,
    pageSize: number = 20,
    search?: string,
  ) {
    const queryBuilder = this.pixelRepository.createQueryBuilder('pixel');

    queryBuilder
      .where('pixel.userId = :userId', { userId })
      .andWhere('pixel.deletedAt IS NULL');

    if (search) {
      queryBuilder.andWhere(
        '(pixel.name LIKE :search OR pixel.slug LIKE :search)',
        {
          search: `%${search}%`,
        },
      );
    }

    const skip = (page - 1) * pageSize;
    queryBuilder.skip(skip).take(pageSize);
    queryBuilder.orderBy('pixel.name', 'ASC');

    const [data, count] = await queryBuilder.getManyAndCount();

    return {
      data,
      count,
      page,
      pageSize,
      search,
    };
  }

  async findOne(pixelId: string) {
    const pixel = await this.pixelRepository.findOne({
      where: { id: pixelId, deletedAt: null },
    });

    if (!pixel) {
      throw new NotFoundException('Pixel not found');
    }

    return pixel;
  }

  async findBySlug(slug: string) {
    const pixel = await this.pixelRepository.findOne({
      where: { slug, deletedAt: null },
    });

    if (!pixel) {
      throw new NotFoundException('Pixel not found');
    }

    return pixel;
  }

  async create(createPixelDto: CreatePixelDto, userId: string) {
    const pixel = this.pixelRepository.create({
      id: createPixelDto.id || uuid(),
      name: createPixelDto.name,
      slug: createPixelDto.slug,
      userId: createPixelDto.teamId ? null : userId,
      teamId: createPixelDto.teamId || null,
    });

    return this.pixelRepository.save(pixel);
  }

  async update(pixelId: string, updatePixelDto: UpdatePixelDto) {
    const pixel = await this.findOne(pixelId);

    const data: any = {};
    if (updatePixelDto.name !== undefined) {
      data.name = updatePixelDto.name;
    }
    if (updatePixelDto.slug !== undefined) {
      data.slug = updatePixelDto.slug;
    }

    try {
      await this.pixelRepository.update(pixelId, data);
      return this.findOne(pixelId);
    } catch (error: any) {
      if (
        error.message?.toLowerCase().includes('unique constraint') &&
        error.message.includes('slug')
      ) {
        throw new BadRequestException('That slug is already taken.');
      }
      throw error;
    }
  }

  async delete(pixelId: string) {
    const pixel = await this.findOne(pixelId);
    await this.pixelRepository.delete(pixelId);
  }

  async canViewPixel(user: any, pixelId: string): Promise<boolean> {
    if (user.isAdmin) {
      return true;
    }

    const pixel = await this.findOne(pixelId);
    if (!pixel) {
      return false;
    }

    if (pixel.userId) {
      return user.userId === pixel.userId;
    }

    if (pixel.teamId) {
      const teamUser = await this.teamUserRepository.findOne({
        where: { teamId: pixel.teamId, userId: user.userId },
      });
      return !!teamUser;
    }

    return false;
  }

  async canUpdatePixel(user: any, pixelId: string): Promise<boolean> {
    if (user.isAdmin) {
      return true;
    }

    const pixel = await this.findOne(pixelId);
    if (!pixel) {
      return false;
    }

    if (pixel.userId) {
      return user.userId === pixel.userId;
    }

    if (pixel.teamId) {
      const teamUser = await this.teamUserRepository.findOne({
        where: { teamId: pixel.teamId, userId: user.userId },
      });
      return (
        teamUser && hasPermission(teamUser.role, PERMISSIONS.WEBSITE_UPDATE)
      );
    }

    return false;
  }

  async canDeletePixel(user: any, pixelId: string): Promise<boolean> {
    if (user.isAdmin) {
      return true;
    }

    const pixel = await this.findOne(pixelId);
    if (!pixel) {
      return false;
    }

    if (pixel.userId) {
      return user.userId === pixel.userId;
    }

    if (pixel.teamId) {
      const teamUser = await this.teamUserRepository.findOne({
        where: { teamId: pixel.teamId, userId: user.userId },
      });
      return (
        teamUser && hasPermission(teamUser.role, PERMISSIONS.WEBSITE_DELETE)
      );
    }

    return false;
  }
}
