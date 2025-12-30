import { Website } from './website.entity';
import { Link } from './link.entity';
import { Pixel } from './pixel.entity';
import { TeamUser } from './team-user.entity';
import { Report } from './report.entity';
export declare class User {
    id: string;
    username: string;
    password: string;
    role: string;
    logoUrl?: string;
    displayName?: string;
    createdAt?: Date;
    updatedAt?: Date;
    deletedAt?: Date;
    websites: Website[];
    createdBy: Website[];
    links: Link[];
    pixels: Pixel[];
    teams: TeamUser[];
    reports: Report[];
}
