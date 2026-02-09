export declare enum TeamRole {
    TEAM_OWNER = "team-owner",
    TEAM_MANAGER = "team-manager",
    TEAM_MEMBER = "team-member",
    TEAM_VIEW_ONLY = "team-view-only"
}
export declare class CreateTeamUserDto {
    userId: string;
    role: TeamRole;
}
