import { ShareService } from './share.service';
export declare class ShareController {
    private readonly shareService;
    constructor(shareService: ShareService);
    getShareData(shareId: string): Promise<{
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
