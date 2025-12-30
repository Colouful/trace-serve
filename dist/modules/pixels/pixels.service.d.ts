import { Repository } from 'typeorm';
import { Pixel } from '../../entities/pixel.entity';
import { TeamUser } from '../../entities/team-user.entity';
import { CreatePixelDto } from './dto/create-pixel.dto';
import { UpdatePixelDto } from './dto/update-pixel.dto';
export declare class PixelsService {
    private pixelRepository;
    private teamUserRepository;
    constructor(pixelRepository: Repository<Pixel>, teamUserRepository: Repository<TeamUser>);
    findAll(userId: string, page?: number, pageSize?: number, search?: string): Promise<{
        data: Pixel[];
        count: number;
        page: number;
        pageSize: number;
        search: string;
    }>;
    findOne(pixelId: string): Promise<Pixel>;
    findBySlug(slug: string): Promise<Pixel>;
    create(createPixelDto: CreatePixelDto, userId: string): Promise<Pixel>;
    update(pixelId: string, updatePixelDto: UpdatePixelDto): Promise<Pixel>;
    delete(pixelId: string): Promise<void>;
    canViewPixel(user: any, pixelId: string): Promise<boolean>;
    canUpdatePixel(user: any, pixelId: string): Promise<boolean>;
    canDeletePixel(user: any, pixelId: string): Promise<boolean>;
}
