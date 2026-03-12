import { User } from './user.entity';
import { Team } from './team.entity';
export declare class Link {
    id: string;
    name: string;
    url: string;
    slug: string;
    userId?: string;
    teamId?: string;
    createdAt?: Date;
    updatedAt?: Date;
    deletedAt?: Date;
    user?: User;
    team?: Team;
}
