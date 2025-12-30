import { Repository } from 'typeorm';
import { Website } from '../../entities/website.entity';
import { Link } from '../../entities/link.entity';
import { Pixel } from '../../entities/pixel.entity';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
export declare class ShareService {
    private websiteRepository;
    private linkRepository;
    private pixelRepository;
    private jwtService;
    private configService;
    constructor(websiteRepository: Repository<Website>, linkRepository: Repository<Link>, pixelRepository: Repository<Pixel>, jwtService: JwtService, configService: ConfigService);
    getSharedWebsite(shareId: string): Promise<{
        websiteId: string;
        token: string;
        linkId?: undefined;
        pixelId?: undefined;
    } | {
        linkId: string;
        token: string;
        websiteId?: undefined;
        pixelId?: undefined;
    } | {
        pixelId: string;
        token: string;
        websiteId?: undefined;
        linkId?: undefined;
    }>;
}
