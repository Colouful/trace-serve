import { Response, Request } from 'express';
import { LinksService } from './links.service';
import { CreateLinkDto } from './dto/create-link.dto';
import { UpdateLinkDto } from './dto/update-link.dto';
import { WebsitesService } from '../websites/websites.service';
import { SendService } from '../send/send.service';
export declare class LinksController {
    private readonly linksService;
    private readonly websitesService;
    private readonly sendService;
    constructor(linksService: LinksService, websitesService: WebsitesService, sendService: SendService);
    redirect(slug: string, request: Request, res: Response): Promise<void>;
    findAll(page?: number, pageSize?: number, search?: string, user?: any): Promise<{
        data: import("../../entities").Link[];
        count: number;
        page: number;
        pageSize: number;
        search: string;
    }>;
    findOne(linkId: string, user?: any): Promise<import("../../entities").Link>;
    create(createLinkDto: CreateLinkDto, user?: any): Promise<import("../../entities").Link>;
    update(linkId: string, updateLinkDto: UpdateLinkDto, user?: any): Promise<import("../../entities").Link>;
    delete(linkId: string, user?: any): Promise<{
        message: string;
    }>;
}
