import { User } from './user.entity';
import { Website } from './website.entity';
export declare class Report {
    id: string;
    userId: string;
    websiteId: string;
    type: string;
    name: string;
    description: string;
    parameters: any;
    createdAt?: Date;
    updatedAt?: Date;
    user: User;
    website: Website;
}
