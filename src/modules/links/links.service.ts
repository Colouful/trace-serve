import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Link } from '../../entities/link.entity';
import { TeamUser } from '../../entities/team-user.entity';
import { uuid } from '../../common/utils/uuid.util';
import { hasPermission } from '../../common/utils/permissions.util';
import { PERMISSIONS } from '../../common/utils/permissions.util';
import { CreateLinkDto } from './dto/create-link.dto';
import { UpdateLinkDto } from './dto/update-link.dto';

@Injectable()
export class LinksService {
  constructor(
    @InjectRepository(Link)
    private linkRepository: Repository<Link>,
    @InjectRepository(TeamUser)
    private teamUserRepository: Repository<TeamUser>,
  ) {}

  async findAll(
    userId: string,
    page: number = 1,
    pageSize: number = 20,
    search?: string,
  ) {
    const queryBuilder = this.linkRepository.createQueryBuilder('link');

    queryBuilder
      .where('link.userId = :userId', { userId })
      .andWhere('link.deletedAt IS NULL');

    if (search) {
      queryBuilder.andWhere(
        '(link.name LIKE :search OR link.url LIKE :search OR link.slug LIKE :search)',
        { search: `%${search}%` },
      );
    }

    const skip = (page - 1) * pageSize;
    queryBuilder.skip(skip).take(pageSize);
    queryBuilder.orderBy('link.name', 'ASC');

    const [data, count] = await queryBuilder.getManyAndCount();

    return {
      data,
      count,
      page,
      pageSize,
      search,
    };
  }

  async findOne(linkId: string) {
    const link = await this.linkRepository.findOne({
      where: { id: linkId, deletedAt: null },
    });

    if (!link) {
      throw new NotFoundException('Link not found');
    }

    return link;
  }

  async findBySlug(slug: string) {
    const link = await this.linkRepository.findOne({
      where: { slug, deletedAt: null },
    });

    if (!link) {
      throw new NotFoundException('Link not found');
    }

    return link;
  }

  async create(createLinkDto: CreateLinkDto, userId: string) {
    const link = this.linkRepository.create({
      id: createLinkDto.id || uuid(),
      name: createLinkDto.name,
      url: createLinkDto.url,
      slug: createLinkDto.slug,
      userId: createLinkDto.teamId ? null : userId,
      teamId: createLinkDto.teamId || null,
    });

    return this.linkRepository.save(link);
  }

  async update(linkId: string, updateLinkDto: UpdateLinkDto) {
    const link = await this.findOne(linkId);

    const data: any = {};
    if (updateLinkDto.name !== undefined) {
      data.name = updateLinkDto.name;
    }
    if (updateLinkDto.url !== undefined) {
      data.url = updateLinkDto.url;
    }
    if (updateLinkDto.slug !== undefined) {
      data.slug = updateLinkDto.slug;
    }

    try {
      await this.linkRepository.update(linkId, data);
      return this.findOne(linkId);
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

  async delete(linkId: string) {
    const link = await this.findOne(linkId);
    await this.linkRepository.delete(linkId);
  }

  async canViewLink(user: any, linkId: string): Promise<boolean> {
    if (user.isAdmin) {
      return true;
    }

    const link = await this.findOne(linkId);
    if (!link) {
      return false;
    }

    if (link.userId) {
      return user.userId === link.userId;
    }

    if (link.teamId) {
      const teamUser = await this.teamUserRepository.findOne({
        where: { teamId: link.teamId, userId: user.userId },
      });
      return !!teamUser;
    }

    return false;
  }

  async canUpdateLink(user: any, linkId: string): Promise<boolean> {
    if (user.isAdmin) {
      return true;
    }

    const link = await this.findOne(linkId);
    if (!link) {
      return false;
    }

    if (link.userId) {
      return user.userId === link.userId;
    }

    if (link.teamId) {
      const teamUser = await this.teamUserRepository.findOne({
        where: { teamId: link.teamId, userId: user.userId },
      });
      return (
        teamUser && hasPermission(teamUser.role, PERMISSIONS.WEBSITE_UPDATE)
      );
    }

    return false;
  }

  async canDeleteLink(user: any, linkId: string): Promise<boolean> {
    if (user.isAdmin) {
      return true;
    }

    const link = await this.findOne(linkId);
    if (!link) {
      return false;
    }

    if (link.userId) {
      return user.userId === link.userId;
    }

    if (link.teamId) {
      const teamUser = await this.teamUserRepository.findOne({
        where: { teamId: link.teamId, userId: user.userId },
      });
      return (
        teamUser && hasPermission(teamUser.role, PERMISSIONS.WEBSITE_DELETE)
      );
    }

    return false;
  }
}
