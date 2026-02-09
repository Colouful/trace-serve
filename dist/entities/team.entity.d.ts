import { Website } from './website.entity';
import { TeamUser } from './team-user.entity';
import { Link } from './link.entity';
import { Pixel } from './pixel.entity';
export declare class Team {
    id: string;
    name: string;
    accessCode?: string;
    logoUrl?: string;
    createdAt?: Date;
    updatedAt?: Date;
    deletedAt?: Date;
    websites: Website[];
    members: TeamUser[];
    links: Link[];
    pixels: Pixel[];
}
