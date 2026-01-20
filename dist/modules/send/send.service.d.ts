import { Repository, DataSource } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { Request } from 'express';
import { Website } from '../../entities/website.entity';
import { Link } from '../../entities/link.entity';
import { Pixel } from '../../entities/pixel.entity';
import { Session } from '../../entities/session.entity';
import { WebsiteEvent } from '../../entities/website-event.entity';
import { EventData } from '../../entities/event-data.entity';
import { SessionData } from '../../entities/session-data.entity';
import { Revenue } from '../../entities/revenue.entity';
import { SendEventDto } from './dto/send-event.dto';
import { RedisCacheService } from '../../redis/redis-cache.service';
export declare class SendService {
    private websiteRepository;
    private linkRepository;
    private pixelRepository;
    private sessionRepository;
    private websiteEventRepository;
    private eventDataRepository;
    private sessionDataRepository;
    private revenueRepository;
    private dataSource;
    private jwtService;
    private configService;
    private redisCacheService;
    constructor(websiteRepository: Repository<Website>, linkRepository: Repository<Link>, pixelRepository: Repository<Pixel>, sessionRepository: Repository<Session>, websiteEventRepository: Repository<WebsiteEvent>, eventDataRepository: Repository<EventData>, sessionDataRepository: Repository<SessionData>, revenueRepository: Repository<Revenue>, dataSource: DataSource, jwtService: JwtService, configService: ConfigService, redisCacheService: RedisCacheService);
    private normalizeHost;
    private extractReportedHost;
    private getWebsiteDomainCached;
    private isDomainMatch;
    sendEvent(sendEventDto: SendEventDto, request: Request | any): Promise<{
        cache: string;
        sessionId: string;
        visitId: string;
    }>;
}
