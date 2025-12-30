import { PixelsService } from './pixels.service';
import { CreatePixelDto } from './dto/create-pixel.dto';
import { UpdatePixelDto } from './dto/update-pixel.dto';
import { WebsitesService } from '../websites/websites.service';
export declare class PixelsController {
    private readonly pixelsService;
    private readonly websitesService;
    constructor(pixelsService: PixelsService, websitesService: WebsitesService);
    findAll(page?: number, pageSize?: number, search?: string, user?: any): Promise<{
        data: import("../../entities").Pixel[];
        count: number;
        page: number;
        pageSize: number;
        search: string;
    }>;
    findOne(pixelId: string, user?: any): Promise<import("../../entities").Pixel>;
    create(createPixelDto: CreatePixelDto, user?: any): Promise<import("../../entities").Pixel>;
    update(pixelId: string, updatePixelDto: UpdatePixelDto, user?: any): Promise<import("../../entities").Pixel>;
    delete(pixelId: string, user?: any): Promise<{
        message: string;
    }>;
}
