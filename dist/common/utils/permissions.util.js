"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ROLE_PERMISSIONS = exports.PERMISSIONS = void 0;
exports.hasPermission = hasPermission;
const Roles_1 = require("../../constant/Roles");
exports.PERMISSIONS = {
    ALL: 'all',
    WEBSITE_CREATE: 'website:create',
    WEBSITE_UPDATE: 'website:update',
    WEBSITE_DELETE: 'website:delete',
    WEBSITE_TRANSFER_TO_TEAM: 'website:transfer-to-team',
    WEBSITE_TRANSFER_TO_USER: 'website:transfer-to-user',
    TEAM_CREATE: 'team:create',
    TEAM_UPDATE: 'team:update',
    TEAM_DELETE: 'team:delete',
};
exports.ROLE_PERMISSIONS = {
    [Roles_1.ROLES.ADMIN]: [exports.PERMISSIONS.ALL],
    [Roles_1.ROLES.USER]: [
        exports.PERMISSIONS.WEBSITE_CREATE,
        exports.PERMISSIONS.WEBSITE_UPDATE,
        exports.PERMISSIONS.WEBSITE_DELETE,
        exports.PERMISSIONS.TEAM_CREATE,
    ],
    [Roles_1.ROLES.VIEW_ONLY]: [],
    [Roles_1.ROLES.TEAM_OWNER]: [
        exports.PERMISSIONS.TEAM_UPDATE,
        exports.PERMISSIONS.TEAM_DELETE,
        exports.PERMISSIONS.WEBSITE_CREATE,
        exports.PERMISSIONS.WEBSITE_UPDATE,
        exports.PERMISSIONS.WEBSITE_DELETE,
        exports.PERMISSIONS.WEBSITE_TRANSFER_TO_TEAM,
        exports.PERMISSIONS.WEBSITE_TRANSFER_TO_USER,
    ],
    [Roles_1.ROLES.TEAM_MANAGER]: [
        exports.PERMISSIONS.TEAM_UPDATE,
        exports.PERMISSIONS.WEBSITE_CREATE,
        exports.PERMISSIONS.WEBSITE_UPDATE,
        exports.PERMISSIONS.WEBSITE_DELETE,
        exports.PERMISSIONS.WEBSITE_TRANSFER_TO_TEAM,
    ],
    [Roles_1.ROLES.TEAM_MEMBER]: [
        exports.PERMISSIONS.WEBSITE_CREATE,
        exports.PERMISSIONS.WEBSITE_UPDATE,
        exports.PERMISSIONS.WEBSITE_DELETE,
    ],
    [Roles_1.ROLES.TEAM_VIEW_ONLY]: [],
};
function hasPermission(role, permission) {
    const permissions = exports.ROLE_PERMISSIONS[role] || [];
    const permissionArray = Array.isArray(permission) ? permission : [permission];
    if (permissions.includes(exports.PERMISSIONS.ALL)) {
        return true;
    }
    return permissionArray.some((p) => permissions.includes(p));
}
//# sourceMappingURL=permissions.util.js.map