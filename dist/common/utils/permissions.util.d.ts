export declare const PERMISSIONS: {
    readonly ALL: "all";
    readonly WEBSITE_CREATE: "website:create";
    readonly WEBSITE_UPDATE: "website:update";
    readonly WEBSITE_DELETE: "website:delete";
    readonly WEBSITE_TRANSFER_TO_TEAM: "website:transfer-to-team";
    readonly WEBSITE_TRANSFER_TO_USER: "website:transfer-to-user";
    readonly TEAM_CREATE: "team:create";
    readonly TEAM_UPDATE: "team:update";
    readonly TEAM_DELETE: "team:delete";
};
export declare const ROLE_PERMISSIONS: {
    readonly admin: readonly ["all"];
    readonly user: readonly ["website:create", "website:update", "website:delete", "team:create"];
    readonly "view-only": readonly [];
    readonly "team-owner": readonly ["team:update", "team:delete", "website:create", "website:update", "website:delete", "website:transfer-to-team", "website:transfer-to-user"];
    readonly "team-manager": readonly ["team:update", "website:create", "website:update", "website:delete", "website:transfer-to-team"];
    readonly "team-member": readonly ["website:create", "website:update", "website:delete"];
    readonly "team-view-only": readonly [];
};
export declare function hasPermission(role: string, permission: string | string[]): boolean;
