import { Team } from './team.entity';
import { User } from './user.entity';
export declare class TeamUser {
    id: string;
    teamId: string;
    userId: string;
    role: string;
    createdAt?: Date;
    updatedAt?: Date;
    team: Team;
    user: User;
}
