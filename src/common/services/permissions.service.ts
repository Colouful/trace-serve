import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Website } from '../../entities/website.entity';
import { TeamUser } from '../../entities/team-user.entity';
import { Link } from '../../entities/link.entity';
import { Pixel } from '../../entities/pixel.entity';
import { User } from '../../entities/user.entity';
import { Team } from '../../entities/team.entity';
import { Report } from '../../entities/report.entity';
import { Segment } from '../../entities/segment.entity';
import { hasPermission, PERMISSIONS } from '../utils/permissions.util';
import { ROLES } from '../../constant/Roles';

export interface AuthUser {
  id: string;
  role: string;
  isAdmin: boolean;
}

@Injectable()
export class PermissionsService {
  constructor(
    @InjectRepository(Website)
    private websiteRepository: Repository<Website>,
    @InjectRepository(TeamUser)
    private teamUserRepository: Repository<TeamUser>,
    @InjectRepository(Link)
    private linkRepository: Repository<Link>,
    @InjectRepository(Pixel)
    private pixelRepository: Repository<Pixel>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Team)
    private teamRepository: Repository<Team>,
    @InjectRepository(Report)
    private reportRepository: Repository<Report>,
    @InjectRepository(Segment)
    private segmentRepository: Repository<Segment>,
  ) {}

  // ========== Website Permissions ==========

  async canViewWebsite(
    user: AuthUser,
    websiteId: string,
    shareToken?: { websiteId: string },
  ): Promise<boolean> {
    if (user.isAdmin) {
      return true;
    }

    if (shareToken?.websiteId === websiteId) {
      return true;
    }

    const website = await this.websiteRepository.findOne({
      where: { id: websiteId, deletedAt: null },
    });

    if (!website) {
      // Check if it's a link or pixel
      const link = await this.linkRepository.findOne({
        where: { id: websiteId, deletedAt: null },
      });

      if (link) {
        if (link.userId) {
          return user.id === link.userId;
        }
        if (link.teamId) {
          const teamUser = await this.teamUserRepository.findOne({
            where: { teamId: link.teamId, userId: user.id },
          });
          return !!teamUser;
        }
        return false;
      }

      const pixel = await this.pixelRepository.findOne({
        where: { id: websiteId, deletedAt: null },
      });

      if (pixel) {
        if (pixel.userId) {
          return user.id === pixel.userId;
        }
        if (pixel.teamId) {
          const teamUser = await this.teamUserRepository.findOne({
            where: { teamId: pixel.teamId, userId: user.id },
          });
          return !!teamUser;
        }
        return false;
      }

      return false;
    }

    if (website.userId) {
      return user.id === website.userId;
    }

    if (website.teamId) {
      const teamUser = await this.teamUserRepository.findOne({
        where: { teamId: website.teamId, userId: user.id },
      });
      return !!teamUser;
    }

    return false;
  }

  async canViewAllWebsites(user: AuthUser): Promise<boolean> {
    return user.isAdmin;
  }

  async canCreateWebsite(user: AuthUser): Promise<boolean> {
    if (user.isAdmin) {
      return true;
    }
    return hasPermission(user.role, PERMISSIONS.WEBSITE_CREATE);
  }

  async canUpdateWebsite(user: AuthUser, websiteId: string): Promise<boolean> {
    if (user.isAdmin) {
      return true;
    }

    const website = await this.websiteRepository.findOne({
      where: { id: websiteId, deletedAt: null },
    });

    if (!website) {
      return false;
    }

    if (website.userId) {
      return user.id === website.userId;
    }

    if (website.teamId) {
      const teamUser = await this.teamUserRepository.findOne({
        where: { teamId: website.teamId, userId: user.id },
      });
      return teamUser
        ? hasPermission(teamUser.role, PERMISSIONS.WEBSITE_UPDATE)
        : false;
    }

    return false;
  }

  async canDeleteWebsite(user: AuthUser, websiteId: string): Promise<boolean> {
    if (user.isAdmin) {
      return true;
    }

    const website = await this.websiteRepository.findOne({
      where: { id: websiteId, deletedAt: null },
    });

    if (!website) {
      return false;
    }

    if (website.userId) {
      return user.id === website.userId;
    }

    if (website.teamId) {
      const teamUser = await this.teamUserRepository.findOne({
        where: { teamId: website.teamId, userId: user.id },
      });
      return teamUser
        ? hasPermission(teamUser.role, PERMISSIONS.WEBSITE_DELETE)
        : false;
    }

    return false;
  }

  async canTransferWebsiteToUser(
    user: AuthUser,
    websiteId: string,
    targetUserId: string,
  ): Promise<boolean> {
    const website = await this.websiteRepository.findOne({
      where: { id: websiteId, deletedAt: null },
    });

    if (!website) {
      return false;
    }

    if (website.teamId && user.id === targetUserId) {
      const teamUser = await this.teamUserRepository.findOne({
        where: { teamId: website.teamId, userId: targetUserId },
      });
      return teamUser
        ? hasPermission(teamUser.role, PERMISSIONS.WEBSITE_TRANSFER_TO_USER)
        : false;
    }

    return false;
  }

  async canTransferWebsiteToTeam(
    user: AuthUser,
    websiteId: string,
    targetTeamId: string,
  ): Promise<boolean> {
    const website = await this.websiteRepository.findOne({
      where: { id: websiteId, deletedAt: null },
    });

    if (!website) {
      return false;
    }

    if (website.userId && website.userId === user.id) {
      const teamUser = await this.teamUserRepository.findOne({
        where: { teamId: targetTeamId, userId: user.id },
      });
      return teamUser
        ? hasPermission(teamUser.role, PERMISSIONS.WEBSITE_TRANSFER_TO_TEAM)
        : false;
    }

    return false;
  }

  async canCreateTeamWebsite(user: AuthUser, teamId: string): Promise<boolean> {
    if (user.isAdmin) {
      return true;
    }

    const teamUser = await this.teamUserRepository.findOne({
      where: { teamId, userId: user.id },
    });

    return teamUser
      ? hasPermission(teamUser.role, PERMISSIONS.WEBSITE_CREATE)
      : false;
  }

  // ========== User Permissions ==========

  async canCreateUser(user: AuthUser): Promise<boolean> {
    return user.isAdmin;
  }

  async canViewUser(user: AuthUser, viewedUserId: string): Promise<boolean> {
    // 参数验证（防止undefined/null绕过）
    if (!user || !user.id) {
      return false;
    }

    if (!viewedUserId) {
      return false;
    }

    // 管理员可以查看所有用户
    if (user.isAdmin) {
      return true;
    }

    // 只能查看自己
    return user.id === viewedUserId;
  }

  async canViewUsers(user: AuthUser): Promise<boolean> {
    return user.isAdmin;
  }

  async canUpdateUser(user: AuthUser, viewedUserId: string): Promise<boolean> {
    if (user.isAdmin) {
      return true;
    }
    return user.id === viewedUserId;
  }

  async canDeleteUser(user: AuthUser): Promise<boolean> {
    return user.isAdmin;
  }

  // ========== Team Permissions ==========

  async canViewTeam(user: AuthUser, teamId: string): Promise<boolean> {
    if (user.isAdmin) {
      return true;
    }

    const teamUser = await this.teamUserRepository.findOne({
      where: { teamId, userId: user.id },
    });

    return !!teamUser;
  }

  async canCreateTeam(user: AuthUser): Promise<boolean> {
    if (user.isAdmin) {
      return true;
    }
    return !!user;
  }

  async canUpdateTeam(user: AuthUser, teamId: string): Promise<boolean> {
    if (user.isAdmin) {
      return true;
    }

    const teamUser = await this.teamUserRepository.findOne({
      where: { teamId, userId: user.id },
    });

    return teamUser
      ? hasPermission(teamUser.role, PERMISSIONS.TEAM_UPDATE)
      : false;
  }

  async canDeleteTeam(user: AuthUser, teamId: string): Promise<boolean> {
    if (user.isAdmin) {
      return true;
    }

    const teamUser = await this.teamUserRepository.findOne({
      where: { teamId, userId: user.id },
    });

    return teamUser
      ? hasPermission(teamUser.role, PERMISSIONS.TEAM_DELETE)
      : false;
  }

  async canDeleteTeamUser(
    user: AuthUser,
    teamId: string,
    removeUserId: string,
  ): Promise<boolean> {
    if (user.isAdmin) {
      return true;
    }

    if (removeUserId === user.id) {
      return true;
    }

    const teamUser = await this.teamUserRepository.findOne({
      where: { teamId, userId: user.id },
    });

    return teamUser
      ? hasPermission(teamUser.role, PERMISSIONS.TEAM_UPDATE)
      : false;
  }

  async canViewAllTeams(user: AuthUser): Promise<boolean> {
    return user.isAdmin;
  }

  // ========== Link Permissions ==========

  async canViewLink(user: AuthUser, linkId: string): Promise<boolean> {
    if (user.isAdmin) {
      return true;
    }

    const link = await this.linkRepository.findOne({
      where: { id: linkId, deletedAt: null },
    });

    if (!link) {
      return false;
    }

    if (link.userId) {
      return user.id === link.userId;
    }

    if (link.teamId) {
      const teamUser = await this.teamUserRepository.findOne({
        where: { teamId: link.teamId, userId: user.id },
      });
      return !!teamUser;
    }

    return false;
  }

  async canUpdateLink(user: AuthUser, linkId: string): Promise<boolean> {
    if (user.isAdmin) {
      return true;
    }

    const link = await this.linkRepository.findOne({
      where: { id: linkId, deletedAt: null },
    });

    if (!link) {
      return false;
    }

    if (link.userId) {
      return user.id === link.userId;
    }

    if (link.teamId) {
      const teamUser = await this.teamUserRepository.findOne({
        where: { teamId: link.teamId, userId: user.id },
      });
      return teamUser
        ? hasPermission(teamUser.role, PERMISSIONS.WEBSITE_UPDATE)
        : false;
    }

    return false;
  }

  async canDeleteLink(user: AuthUser, linkId: string): Promise<boolean> {
    if (user.isAdmin) {
      return true;
    }

    const link = await this.linkRepository.findOne({
      where: { id: linkId, deletedAt: null },
    });

    if (!link) {
      return false;
    }

    if (link.userId) {
      return user.id === link.userId;
    }

    if (link.teamId) {
      const teamUser = await this.teamUserRepository.findOne({
        where: { teamId: link.teamId, userId: user.id },
      });
      return teamUser
        ? hasPermission(teamUser.role, PERMISSIONS.WEBSITE_DELETE)
        : false;
    }

    return false;
  }

  // ========== Pixel Permissions ==========

  async canViewPixel(user: AuthUser, pixelId: string): Promise<boolean> {
    if (user.isAdmin) {
      return true;
    }

    const pixel = await this.pixelRepository.findOne({
      where: { id: pixelId, deletedAt: null },
    });

    if (!pixel) {
      return false;
    }

    if (pixel.userId) {
      return user.id === pixel.userId;
    }

    if (pixel.teamId) {
      const teamUser = await this.teamUserRepository.findOne({
        where: { teamId: pixel.teamId, userId: user.id },
      });
      return !!teamUser;
    }

    return false;
  }

  async canUpdatePixel(user: AuthUser, pixelId: string): Promise<boolean> {
    if (user.isAdmin) {
      return true;
    }

    const pixel = await this.pixelRepository.findOne({
      where: { id: pixelId, deletedAt: null },
    });

    if (!pixel) {
      return false;
    }

    if (pixel.userId) {
      return user.id === pixel.userId;
    }

    if (pixel.teamId) {
      const teamUser = await this.teamUserRepository.findOne({
        where: { teamId: pixel.teamId, userId: user.id },
      });
      return teamUser
        ? hasPermission(teamUser.role, PERMISSIONS.WEBSITE_UPDATE)
        : false;
    }

    return false;
  }

  async canDeletePixel(user: AuthUser, pixelId: string): Promise<boolean> {
    if (user.isAdmin) {
      return true;
    }

    const pixel = await this.pixelRepository.findOne({
      where: { id: pixelId, deletedAt: null },
    });

    if (!pixel) {
      return false;
    }

    if (pixel.userId) {
      return user.id === pixel.userId;
    }

    if (pixel.teamId) {
      const teamUser = await this.teamUserRepository.findOne({
        where: { teamId: pixel.teamId, userId: user.id },
      });
      return teamUser
        ? hasPermission(teamUser.role, PERMISSIONS.WEBSITE_DELETE)
        : false;
    }

    return false;
  }

  // ========== Report Permissions ==========

  async canViewReport(user: AuthUser, report: Report): Promise<boolean> {
    if (user.isAdmin) {
      return true;
    }

    if (report.userId === user.id) {
      return true;
    }

    return this.canViewWebsite(user, report.websiteId);
  }

  async canUpdateReport(user: AuthUser, report: Report): Promise<boolean> {
    if (user.isAdmin) {
      return true;
    }

    if (report.userId === user.id) {
      return true;
    }

    return this.canUpdateWebsite(user, report.websiteId);
  }

  async canDeleteReport(user: AuthUser, report: Report): Promise<boolean> {
    return this.canUpdateReport(user, report);
  }

  // ========== Segment Permissions ==========

  async canViewSegment(user: AuthUser, segment: Segment): Promise<boolean> {
    return this.canViewWebsite(user, segment.websiteId);
  }

  async canUpdateSegment(user: AuthUser, segment: Segment): Promise<boolean> {
    return this.canUpdateWebsite(user, segment.websiteId);
  }

  async canDeleteSegment(user: AuthUser, segment: Segment): Promise<boolean> {
    return this.canDeleteWebsite(user, segment.websiteId);
  }
}
