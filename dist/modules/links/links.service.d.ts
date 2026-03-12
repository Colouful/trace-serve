import { Repository } from 'typeorm';
import { Link } from '../../entities/link.entity';
import { TeamUser } from '../../entities/team-user.entity';
import { CreateLinkDto } from './dto/create-link.dto';
import { UpdateLinkDto } from './dto/update-link.dto';
export declare class LinksService {
    private linkRepository;
    private teamUserRepository;
    constructor(linkRepository: Repository<Link>, teamUserRepository: Repository<TeamUser>);
    findAll(userId: string, page?: number, pageSize?: number, search?: string): Promise<{
        data: Link[];
        count: number;
        page: number;
        pageSize: number;
        search: string;
    }>;
    findOne(linkId: string): Promise<Link>;
    findBySlug(slug: string): Promise<Link>;
    create(createLinkDto: CreateLinkDto, userId: string): Promise<Link>;
    update(linkId: string, updateLinkDto: UpdateLinkDto): Promise<Link>;
    delete(linkId: string): Promise<void>;
    canViewLink(user: any, linkId: string): Promise<boolean>;
    canUpdateLink(user: any, linkId: string): Promise<boolean>;
    canDeleteLink(user: any, linkId: string): Promise<boolean>;
}
