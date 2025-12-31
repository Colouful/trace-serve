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
var TeamsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.TeamsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const team_entity_1 = require("../../entities/team.entity");
const team_user_entity_1 = require("../../entities/team-user.entity");
const website_entity_1 = require("../../entities/website.entity");
const Roles_1 = require("../../constant/Roles");
const uuid_util_1 = require("../../common/utils/uuid.util");
const generate_util_1 = require("../../common/utils/generate.util");
const permissions_service_1 = require("../../common/services/permissions.service");
let TeamsService = TeamsService_1 = class TeamsService {
    constructor(teamRepository, teamUserRepository, websiteRepository, dataSource, permissionsService) {
        this.teamRepository = teamRepository;
        this.teamUserRepository = teamUserRepository;
        this.websiteRepository = websiteRepository;
        this.dataSource = dataSource;
        this.permissionsService = permissionsService;
        this.logger = new common_1.Logger(TeamsService_1.name);
    }
    async findAll(userId, page = 1, pageSize = 20, search, orderBy, sortDescending = false) {
        const queryBuilder = this.teamRepository.createQueryBuilder('team');
        queryBuilder
            .innerJoin('team.members', 'member')
            .where('member.userId = :userId', { userId })
            .andWhere('team.deletedAt IS NULL');
        if (search) {
            queryBuilder.andWhere('team.name LIKE :search', {
                search: `%${search}%`,
            });
        }
        const skip = (page - 1) * pageSize;
        queryBuilder.skip(skip).take(pageSize);
        if (orderBy) {
            queryBuilder.orderBy(`team.${orderBy}`, sortDescending ? 'DESC' : 'ASC');
        }
        queryBuilder
            .leftJoinAndSelect('team.members', 'members')
            .leftJoinAndSelect('members.user', 'user')
            .loadRelationCountAndMap('team.websiteCount', 'team.websites', 'websites', (qb) => qb.where('websites.deletedAt IS NULL'))
            .loadRelationCountAndMap('team.memberCount', 'team.members', 'members', (qb) => qb.where('user.deletedAt IS NULL'));
        const [data, count] = await queryBuilder.getManyAndCount();
        return {
            data,
            count,
            page,
            pageSize,
            orderBy,
            search,
        };
    }
    async findAllForUser(userId) {
        return this.teamRepository.find({
            where: {
                deletedAt: null,
                members: {
                    userId,
                },
            },
            select: ['id', 'name', 'logoUrl'],
        });
    }
    async findOne(teamId, includeMembers = false) {
        const relations = includeMembers ? ['members', 'members.user'] : [];
        const team = await this.teamRepository.findOne({
            where: { id: teamId, deletedAt: null },
            relations,
        });
        if (!team) {
            throw new common_1.NotFoundException('Team not found');
        }
        return team;
    }
    async findByAccessCode(accessCode) {
        const trimmedAccessCode = accessCode?.trim() || '';
        const rawTeam = await this.teamRepository.query('SELECT team_id, name, access_code, deleted_at FROM team WHERE access_code = ? AND deleted_at IS NULL', [trimmedAccessCode]);
        if (!rawTeam || rawTeam.length === 0) {
            const rawTeamTrimmed = await this.teamRepository.query('SELECT team_id, name, access_code, deleted_at FROM team WHERE TRIM(access_code) = ? AND deleted_at IS NULL', [trimmedAccessCode]);
            if (rawTeamTrimmed && rawTeamTrimmed.length > 0) {
                return await this.teamRepository.findOne({
                    where: { id: rawTeamTrimmed[0].team_id },
                });
            }
        }
        if (!rawTeam || rawTeam.length === 0) {
            const rawTeamCaseInsensitive = await this.teamRepository.query('SELECT team_id, name, access_code, deleted_at FROM team WHERE UPPER(TRIM(access_code)) = UPPER(?) AND deleted_at IS NULL', [trimmedAccessCode]);
            if (rawTeamCaseInsensitive && rawTeamCaseInsensitive.length > 0) {
                return await this.teamRepository.findOne({
                    where: { id: rawTeamCaseInsensitive[0].team_id },
                });
            }
        }
        if (rawTeam && rawTeam.length > 0) {
            const raw = rawTeam[0];
            return await this.teamRepository.findOne({
                where: { id: raw.team_id },
            });
        }
        return null;
    }
    async create(createTeamDto, userId) {
        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();
        try {
            const team = queryRunner.manager.create(team_entity_1.Team, {
                id: (0, uuid_util_1.uuid)(),
                name: createTeamDto.name,
                accessCode: `team_${(0, generate_util_1.getRandomChars)(16)}`,
            });
            const savedTeam = await queryRunner.manager.save(team);
            const teamUser = queryRunner.manager.create(team_user_entity_1.TeamUser, {
                id: (0, uuid_util_1.uuid)(),
                teamId: savedTeam.id,
                userId,
                role: Roles_1.ROLES.TEAM_OWNER,
            });
            await queryRunner.manager.save(teamUser);
            await queryRunner.commitTransaction();
            return savedTeam;
        }
        catch (error) {
            await queryRunner.rollbackTransaction();
            throw error;
        }
        finally {
            await queryRunner.release();
        }
    }
    async update(teamId, updateTeamDto) {
        const team = await this.findOne(teamId);
        const data = {};
        if (updateTeamDto.name !== undefined) {
            data.name = updateTeamDto.name;
        }
        if (updateTeamDto.accessCode !== undefined) {
            data.accessCode = updateTeamDto.accessCode;
        }
        await this.teamRepository.update(teamId, data);
        return this.findOne(teamId);
    }
    async delete(teamId) {
        const team = await this.findOne(teamId);
        const cloudMode = process.env.CLOUD_MODE === 'true';
        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();
        try {
            if (cloudMode) {
                await queryRunner.manager.update(team_entity_1.Team, { id: teamId }, { deletedAt: new Date() });
            }
            else {
                await queryRunner.manager.delete(team_user_entity_1.TeamUser, { teamId });
                await queryRunner.manager.delete(team_entity_1.Team, { id: teamId });
            }
            await queryRunner.commitTransaction();
        }
        catch (error) {
            await queryRunner.rollbackTransaction();
            throw error;
        }
        finally {
            await queryRunner.release();
        }
    }
    async joinTeam(accessCode, userId) {
        const team = await this.findByAccessCode(accessCode);
        if (!team) {
            throw new common_1.NotFoundException('Team not found.');
        }
        const existingTeamUser = await this.teamUserRepository.findOne({
            where: { teamId: team.id, userId },
        });
        if (existingTeamUser) {
            throw new common_1.BadRequestException('User is already a team member.');
        }
        const teamUser = this.teamUserRepository.create({
            id: (0, uuid_util_1.uuid)(),
            teamId: team.id,
            userId,
            role: Roles_1.ROLES.TEAM_MEMBER,
        });
        return await this.teamUserRepository.save(teamUser);
    }
    async getTeamUser(teamId, userId) {
        return this.teamUserRepository.findOne({
            where: { teamId, userId },
        });
    }
    async canCreateTeam(user) {
        return this.permissionsService.canCreateTeam({
            id: user.userId,
            role: user.role,
            isAdmin: user.isAdmin,
        });
    }
    async canViewTeam(user, teamId) {
        return this.permissionsService.canViewTeam({ id: user.userId, role: user.role, isAdmin: user.isAdmin }, teamId);
    }
    async canUpdateTeam(user, teamId) {
        return this.permissionsService.canUpdateTeam({ id: user.userId, role: user.role, isAdmin: user.isAdmin }, teamId);
    }
    async canDeleteTeam(user, teamId) {
        return this.permissionsService.canDeleteTeam({ id: user.userId, role: user.role, isAdmin: user.isAdmin }, teamId);
    }
    async canDeleteTeamUser(user, teamId, removeUserId) {
        return this.permissionsService.canDeleteTeamUser({ id: user.userId, role: user.role, isAdmin: user.isAdmin }, teamId, removeUserId);
    }
    async getTeamUsers(teamId, page = 1, pageSize = 20, search) {
        const queryBuilder = this.teamUserRepository.createQueryBuilder('teamUser');
        queryBuilder
            .where('teamUser.teamId = :teamId', { teamId })
            .leftJoinAndSelect('teamUser.user', 'user')
            .andWhere('user.deletedAt IS NULL');
        if (search) {
            queryBuilder.andWhere('user.username LIKE :search', {
                search: `%${search}%`,
            });
        }
        queryBuilder.orderBy('teamUser.createdAt', 'ASC');
        const skip = (page - 1) * pageSize;
        queryBuilder.skip(skip).take(pageSize);
        const [data, count] = await queryBuilder.getManyAndCount();
        return {
            data,
            count,
            page,
            pageSize,
            search,
        };
    }
    async createTeamUser(teamId, userId, role) {
        const existingTeamUser = await this.getTeamUser(teamId, userId);
        if (existingTeamUser) {
            throw new common_1.BadRequestException('User is already a member of the Team.');
        }
        const teamUser = this.teamUserRepository.create({
            id: (0, uuid_util_1.uuid)(),
            teamId,
            userId,
            role,
        });
        return this.teamUserRepository.save(teamUser);
    }
    async updateTeamUser(teamUserId, role) {
        await this.teamUserRepository.update(teamUserId, { role });
        return this.teamUserRepository.findOne({
            where: { id: teamUserId },
            relations: ['user'],
        });
    }
    async removeTeamUser(teamId, userId) {
        const teamUser = await this.getTeamUser(teamId, userId);
        if (!teamUser) {
            throw new common_1.BadRequestException('The User does not exists on this team.');
        }
        await this.teamUserRepository.delete({ teamId, userId });
    }
    async getTeamWebsites(teamId, page = 1, pageSize = 20, search) {
        const queryBuilder = this.websiteRepository.createQueryBuilder('website');
        queryBuilder
            .where('website.teamId = :teamId', { teamId })
            .andWhere('website.deletedAt IS NULL');
        if (search) {
            queryBuilder.andWhere('(website.name LIKE :search OR website.domain LIKE :search)', { search: `%${search}%` });
        }
        queryBuilder.orderBy('website.name', 'ASC');
        const skip = (page - 1) * pageSize;
        queryBuilder.skip(skip).take(pageSize);
        const [data, count] = await queryBuilder.getManyAndCount();
        return {
            data,
            count,
            page,
            pageSize,
            search,
        };
    }
    async findAllForAdmin(page = 1, pageSize = 20, search, orderBy = 'createdAt', sortDescending = true) {
        const queryBuilder = this.teamRepository.createQueryBuilder('team');
        if (search) {
            queryBuilder.where('team.name LIKE :search', { search: `%${search}%` });
        }
        queryBuilder.andWhere('team.deletedAt IS NULL');
        const skip = (page - 1) * pageSize;
        queryBuilder.skip(skip).take(pageSize);
        if (orderBy) {
            queryBuilder.orderBy(`team.${orderBy}`, sortDescending ? 'DESC' : 'ASC');
        }
        queryBuilder
            .leftJoinAndSelect('team.members', 'members')
            .leftJoinAndSelect('members.user', 'user')
            .loadRelationCountAndMap('team.websiteCount', 'team.websites', 'websites', (qb) => qb.where('websites.deletedAt IS NULL'))
            .loadRelationCountAndMap('team.memberCount', 'team.members', 'members', (qb) => qb.where('user.deletedAt IS NULL'));
        const [data, count] = await queryBuilder.getManyAndCount();
        const dataWithCount = data.map((team) => ({
            ...team,
            _count: {
                websites: team.websiteCount ?? 0,
                members: team.memberCount ?? 0,
            },
        }));
        return {
            data: dataWithCount,
            count,
            page,
            pageSize,
            orderBy,
            search,
        };
    }
    async isLastOwner(teamId) {
        const ownerCount = await this.teamUserRepository.count({
            where: { teamId, role: Roles_1.ROLES.TEAM_OWNER },
        });
        return ownerCount <= 1;
    }
    async getOwnerCount(teamId) {
        return this.teamUserRepository.count({
            where: { teamId, role: Roles_1.ROLES.TEAM_OWNER },
        });
    }
    async safeUpdateTeamUserRole(teamId, userId, newRole, operatorId, operatorIsAdmin) {
        const targetUser = await this.getTeamUser(teamId, userId);
        if (!targetUser) {
            throw new common_1.NotFoundException('User not found in team');
        }
        const operatorUser = await this.getTeamUser(teamId, operatorId);
        if (newRole === Roles_1.ROLES.TEAM_OWNER && targetUser.role !== Roles_1.ROLES.TEAM_OWNER) {
            if (!operatorIsAdmin && operatorUser?.role !== Roles_1.ROLES.TEAM_OWNER) {
                throw new common_1.ForbiddenException('Only team owner can assign owner role');
            }
        }
        if (targetUser.role === Roles_1.ROLES.TEAM_OWNER && newRole !== Roles_1.ROLES.TEAM_OWNER) {
            const ownerCount = await this.getOwnerCount(teamId);
            if (ownerCount <= 1) {
                throw new common_1.ForbiddenException('Cannot demote the last team owner');
            }
            if (!operatorIsAdmin &&
                operatorUser?.role !== Roles_1.ROLES.TEAM_OWNER &&
                operatorId !== userId) {
                throw new common_1.ForbiddenException('You do not have permission to demote a team owner');
            }
        }
        if (operatorId === userId &&
            newRole === Roles_1.ROLES.TEAM_OWNER &&
            targetUser.role !== Roles_1.ROLES.TEAM_OWNER &&
            !operatorIsAdmin) {
            throw new common_1.ForbiddenException('You cannot promote yourself to owner');
        }
        return this.updateTeamUser(targetUser.id, newRole);
    }
};
exports.TeamsService = TeamsService;
exports.TeamsService = TeamsService = TeamsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(team_entity_1.Team)),
    __param(1, (0, typeorm_1.InjectRepository)(team_user_entity_1.TeamUser)),
    __param(2, (0, typeorm_1.InjectRepository)(website_entity_1.Website)),
    __param(4, (0, common_1.Inject)((0, common_1.forwardRef)(() => permissions_service_1.PermissionsService))),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.DataSource,
        permissions_service_1.PermissionsService])
], TeamsService);
//# sourceMappingURL=teams.service.js.map