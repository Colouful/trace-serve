import { ROLES } from '../../constant/Roles';

export const PERMISSIONS = {
  ALL: 'all',
  WEBSITE_CREATE: 'website:create',
  WEBSITE_UPDATE: 'website:update',
  WEBSITE_DELETE: 'website:delete',
  WEBSITE_TRANSFER_TO_TEAM: 'website:transfer-to-team',
  WEBSITE_TRANSFER_TO_USER: 'website:transfer-to-user',
  TEAM_CREATE: 'team:create',
  TEAM_UPDATE: 'team:update',
  TEAM_DELETE: 'team:delete',
} as const;

export const ROLE_PERMISSIONS = {
  [ROLES.ADMIN]: [PERMISSIONS.ALL],
  [ROLES.USER]: [
    PERMISSIONS.WEBSITE_CREATE,
    PERMISSIONS.WEBSITE_UPDATE,
    PERMISSIONS.WEBSITE_DELETE,
    PERMISSIONS.TEAM_CREATE,
  ],
  [ROLES.VIEW_ONLY]: [],
  [ROLES.TEAM_OWNER]: [
    PERMISSIONS.TEAM_UPDATE,
    PERMISSIONS.TEAM_DELETE,
    PERMISSIONS.WEBSITE_CREATE,
    PERMISSIONS.WEBSITE_UPDATE,
    PERMISSIONS.WEBSITE_DELETE,
    PERMISSIONS.WEBSITE_TRANSFER_TO_TEAM,
    PERMISSIONS.WEBSITE_TRANSFER_TO_USER,
  ],
  [ROLES.TEAM_MANAGER]: [
    PERMISSIONS.TEAM_UPDATE,
    PERMISSIONS.WEBSITE_CREATE,
    PERMISSIONS.WEBSITE_UPDATE,
    PERMISSIONS.WEBSITE_DELETE,
    PERMISSIONS.WEBSITE_TRANSFER_TO_TEAM,
  ],
  [ROLES.TEAM_MEMBER]: [
    PERMISSIONS.WEBSITE_CREATE,
    PERMISSIONS.WEBSITE_UPDATE,
    PERMISSIONS.WEBSITE_DELETE,
  ],
  [ROLES.TEAM_VIEW_ONLY]: [],
} as const;

export function hasPermission(
  role: string,
  permission: string | string[],
): boolean {
  const permissions = ROLE_PERMISSIONS[role] || [];
  const permissionArray = Array.isArray(permission) ? permission : [permission];

  if (permissions.includes(PERMISSIONS.ALL)) {
    return true;
  }

  return permissionArray.some((p) => permissions.includes(p));
}
