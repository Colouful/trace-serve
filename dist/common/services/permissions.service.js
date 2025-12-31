"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PermissionsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const website_entity_1 = require("../../entities/website.entity");
const team_user_entity_1 = require("../../entities/team-user.entity");
const link_entity_1 = require("../../entities/link.entity");
const pixel_entity_1 = require("../../entities/pixel.entity");
const user_entity_1 = require("../../entities/user.entity");
const team_entity_1 = require("../../entities/team.entity");
const report_entity_1 = require("../../entities/report.entity");
const segment_entity_1 = require("../../entities/segment.entity");
const permissions_util_1 = require("../utils/permissions.util");
let PermissionsService = class PermissionsService {
    constructor(websiteRepository, teamUserRepository, linkRepository, pixelRepository, userRepository, teamRepository, reportRepository, segmentRepository) {
        this.websiteRepository = websiteRepository;
        this.teamUserRepository = teamUserRepository;
        this.linkRepository = linkRepository;
        this.pixelRepository = pixelRepository;
        this.userRepository = userRepository;
        this.teamRepository = teamRepository;
        this.reportRepository = reportRepository;
        this.segmentRepository = segmentRepository;
    }
    async canViewWebsite(user, websiteId, shareToken) {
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
    async canViewAllWebsites(user) {
        return user.isAdmin;
    }
    async canCreateWebsite(user) {
        if (user.isAdmin) {
            return true;
        }
        return (0, permissions_util_1.hasPermission)(user.role, permissions_util_1.PERMISSIONS.WEBSITE_CREATE);
    }
    async canUpdateWebsite(user, websiteId) {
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
                ? (0, permissions_util_1.hasPermission)(teamUser.role, permissions_util_1.PERMISSIONS.WEBSITE_UPDATE)
                : false;
        }
        return false;
    }
    async canDeleteWebsite(user, websiteId) {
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
                ? (0, permissions_util_1.hasPermission)(teamUser.role, permissions_util_1.PERMISSIONS.WEBSITE_DELETE)
                : false;
        }
        return false;
    }
    async canTransferWebsiteToUser(user, websiteId, targetUserId) {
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
                ? (0, permissions_util_1.hasPermission)(teamUser.role, permissions_util_1.PERMISSIONS.WEBSITE_TRANSFER_TO_USER)
                : false;
        }
        return false;
    }
    async canTransferWebsiteToTeam(user, websiteId, targetTeamId) {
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
                ? (0, permissions_util_1.hasPermission)(teamUser.role, permissions_util_1.PERMISSIONS.WEBSITE_TRANSFER_TO_TEAM)
                : false;
        }
        return false;
    }
    async canCreateTeamWebsite(user, teamId) {
        if (user.isAdmin) {
            return true;
        }
        const teamUser = await this.teamUserRepository.findOne({
            where: { teamId, userId: user.id },
        });
        return teamUser
            ? (0, permissions_util_1.hasPermission)(teamUser.role, permissions_util_1.PERMISSIONS.WEBSITE_CREATE)
            : false;
    }
    async canCreateUser(user) {
        return user.isAdmin;
    }
    async canViewUser(user, viewedUserId) {
        if (!user || !user.id) {
            return false;
        }
        if (!viewedUserId) {
            return false;
        }
        if (user.isAdmin) {
            return true;
        }
        return user.id === viewedUserId;
    }
    async canViewUsers(user) {
        return user.isAdmin;
    }
    async canUpdateUser(user, viewedUserId) {
        if (user.isAdmin) {
            return true;
        }
        return user.id === viewedUserId;
    }
    async canDeleteUser(user) {
        return user.isAdmin;
    }
    async canViewTeam(user, teamId) {
        if (user.isAdmin) {
            return true;
        }
        const teamUser = await this.teamUserRepository.findOne({
            where: { teamId, userId: user.id },
        });
        return !!teamUser;
    }
    async canCreateTeam(user) {
        if (user.isAdmin) {
            return true;
        }
        return !!user;
    }
    async canUpdateTeam(user, teamId) {
        if (user.isAdmin) {
            return true;
        }
        const teamUser = await this.teamUserRepository.findOne({
            where: { teamId, userId: user.id },
        });
        return teamUser
            ? (0, permissions_util_1.hasPermission)(teamUser.role, permissions_util_1.PERMISSIONS.TEAM_UPDATE)
            : false;
    }
    async canDeleteTeam(user, teamId) {
        if (user.isAdmin) {
            return true;
        }
        const teamUser = await this.teamUserRepository.findOne({
            where: { teamId, userId: user.id },
        });
        return teamUser
            ? (0, permissions_util_1.hasPermission)(teamUser.role, permissions_util_1.PERMISSIONS.TEAM_DELETE)
            : false;
    }
    async canDeleteTeamUser(user, teamId, removeUserId) {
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
            ? (0, permissions_util_1.hasPermission)(teamUser.role, permissions_util_1.PERMISSIONS.TEAM_UPDATE)
            : false;
    }
    async canViewAllTeams(user) {
        return user.isAdmin;
    }
    async canViewLink(user, linkId) {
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
    async canUpdateLink(user, linkId) {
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
                ? (0, permissions_util_1.hasPermission)(teamUser.role, permissions_util_1.PERMISSIONS.WEBSITE_UPDATE)
                : false;
        }
        return false;
    }
    async canDeleteLink(user, linkId) {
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
                ? (0, permissions_util_1.hasPermission)(teamUser.role, permissions_util_1.PERMISSIONS.WEBSITE_DELETE)
                : false;
        }
        return false;
    }
    async canViewPixel(user, pixelId) {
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
    async canUpdatePixel(user, pixelId) {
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
                ? (0, permissions_util_1.hasPermission)(teamUser.role, permissions_util_1.PERMISSIONS.WEBSITE_UPDATE)
                : false;
        }
        return false;
    }
    async canDeletePixel(user, pixelId) {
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
                ? (0, permissions_util_1.hasPermission)(teamUser.role, permissions_util_1.PERMISSIONS.WEBSITE_DELETE)
                : false;
        }
        return false;
    }
    async canViewReport(user, report) {
        if (user.isAdmin) {
            return true;
        }
        if (report.userId === user.id) {
            return true;
        }
        return this.canViewWebsite(user, report.websiteId);
    }
    async canUpdateReport(user, report) {
        if (user.isAdmin) {
            return true;
        }
        if (report.userId === user.id) {
            return true;
        }
        return this.canUpdateWebsite(user, report.websiteId);
    }
    async canDeleteReport(user, report) {
        return this.canUpdateReport(user, report);
    }
    async canViewSegment(user, segment) {
        return this.canViewWebsite(user, segment.websiteId);
    }
    async canUpdateSegment(user, segment) {
        return this.canUpdateWebsite(user, segment.websiteId);
    }
    async canDeleteSegment(user, segment) {
        return this.canDeleteWebsite(user, segment.websiteId);
    }
};
exports.PermissionsService = PermissionsService;
exports.PermissionsService = PermissionsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(website_entity_1.Website)),
    __param(1, (0, typeorm_1.InjectRepository)(team_user_entity_1.TeamUser)),
    __param(2, (0, typeorm_1.InjectRepository)(link_entity_1.Link)),
    __param(3, (0, typeorm_1.InjectRepository)(pixel_entity_1.Pixel)),
    __param(4, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(5, (0, typeorm_1.InjectRepository)(team_entity_1.Team)),
    __param(6, (0, typeorm_1.InjectRepository)(report_entity_1.Report)),
    __param(7, (0, typeorm_1.InjectRepository)(segment_entity_1.Segment)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], PermissionsService);
//# sourceMappingURL=permissions.service.js.map