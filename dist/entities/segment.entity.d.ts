import { Website } from './website.entity';
export declare class Segment {
    id: string;
    websiteId: string;
    type: string;
    name: string;
    parameters: any;
    createdAt?: Date;
    updatedAt?: Date;
    website: Website;
}
