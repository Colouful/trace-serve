export declare enum TeamRole {
    TEAM_MEMBER = "team-member",
    TEAM_VIEW_ONLY = "team-view-only",
    TEAM_MANAGER = "team-manager"
}
export declare class CreateTeamUserDto {
    userId: string;
    role: TeamRole;
}
