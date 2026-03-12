import { Repository } from 'typeorm';
import { Website } from '../../entities/website.entity';
import { TeamUser } from '../../entities/team-user.entity';
import { Link } from '../../entities/link.entity';
import { Pixel } from '../../entities/pixel.entity';
import { User } from '../../entities/user.entity';
import { Team } from '../../entities/team.entity';
import { Report } from '../../entities/report.entity';
import { Segment } from '../../entities/segment.entity';
export interface AuthUser {
    id: string;
    role: string;
    isAdmin: boolean;
}
export declare class PermissionsService {
    private websiteRepository;
    private teamUserRepository;
    private linkRepository;
    private pixelRepository;
    private userRepository;
    private teamRepository;
    private reportRepository;
    private segmentRepository;
    constructor(websiteRepository: Repository<Website>, teamUserRepository: Repository<TeamUser>, linkRepository: Repository<Link>, pixelRepository: Repository<Pixel>, userRepository: Repository<User>, teamRepository: Repository<Team>, reportRepository: Repository<Report>, segmentRepository: Repository<Segment>);
    canViewWebsite(user: AuthUser, websiteId: string, shareToken?: {
        websiteId: string;
    }): Promise<boolean>;
    canViewAllWebsites(user: AuthUser): Promise<boolean>;
    canCreateWebsite(user: AuthUser): Promise<boolean>;
    canUpdateWebsite(user: AuthUser, websiteId: string): Promise<boolean>;
    canDeleteWebsite(user: AuthUser, websiteId: string): Promise<boolean>;
    canTransferWebsiteToUser(user: AuthUser, websiteId: string, targetUserId: string): Promise<boolean>;
    canTransferWebsiteToTeam(user: AuthUser, websiteId: string, targetTeamId: string): Promise<boolean>;
    canCreateTeamWebsite(user: AuthUser, teamId: string): Promise<boolean>;
    canCreateUser(user: AuthUser): Promise<boolean>;
    canViewUser(user: AuthUser, viewedUserId: string): Promise<boolean>;
    canViewUsers(user: AuthUser): Promise<boolean>;
    canUpdateUser(user: AuthUser, viewedUserId: string): Promise<boolean>;
    canDeleteUser(user: AuthUser): Promise<boolean>;
    canViewTeam(user: AuthUser, teamId: string): Promise<boolean>;
    canCreateTeam(user: AuthUser): Promise<boolean>;
    canUpdateTeam(user: AuthUser, teamId: string): Promise<boolean>;
    canDeleteTeam(user: AuthUser, teamId: string): Promise<boolean>;
    canDeleteTeamUser(user: AuthUser, teamId: string, removeUserId: string): Promise<boolean>;
    canViewAllTeams(user: AuthUser): Promise<boolean>;
    canViewLink(user: AuthUser, linkId: string): Promise<boolean>;
    canUpdateLink(user: AuthUser, linkId: string): Promise<boolean>;
    canDeleteLink(user: AuthUser, linkId: string): Promise<boolean>;
    canViewPixel(user: AuthUser, pixelId: string): Promise<boolean>;
    canUpdatePixel(user: AuthUser, pixelId: string): Promise<boolean>;
    canDeletePixel(user: AuthUser, pixelId: string): Promise<boolean>;
    canViewReport(user: AuthUser, report: Report): Promise<boolean>;
    canUpdateReport(user: AuthUser, report: Report): Promise<boolean>;
    canDeleteReport(user: AuthUser, report: Report): Promise<boolean>;
    canViewSegment(user: AuthUser, segment: Segment): Promise<boolean>;
    canUpdateSegment(user: AuthUser, segment: Segment): Promise<boolean>;
    canDeleteSegment(user: AuthUser, segment: Segment): Promise<boolean>;
}
