import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { User } from '../../entities/user.entity';
import { TeamUser } from '../../entities/team-user.entity';
import { ROLES } from '../../constant/Roles';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(TeamUser)
    private teamUserRepository: Repository<TeamUser>,
    private jwtService: JwtService,
  ) {}

  async validateUser(username: string, password: string): Promise<any> {
    const user = await this.userRepository.findOne({
      where: { username, deletedAt: null },
      select: ['id', 'username', 'password', 'role', 'createdAt'],
    });

    if (!user) {
      return null;
    }

    const isPasswordValid = bcrypt.compareSync(password, user.password);
    if (!isPasswordValid) {
      return null;
    }

    const { password: _, ...result } = user;
    return result;
  }

  async login(user: any) {
    const payload = { userId: user.id, role: user.role };
    const token = this.jwtService.sign(payload);

    // 获取用户的所有团队
    const teams = await this.teamUserRepository.find({
      where: { userId: user.id },
      relations: ['team'],
    });

    return {
      token,
      user: {
        id: user.id,
        username: user.username,
        role: user.role,
        createdAt: user.createdAt,
        isAdmin: user.role === ROLES.ADMIN,
        teams: teams.map((tu) => ({
          id: tu.team.id,
          name: tu.team.name,
          role: tu.role,
        })),
      },
    };
  }

  async verify(userId: string) {
    const user = await this.userRepository.findOne({
      where: { id: userId, deletedAt: null },
      select: ['id', 'username', 'role', 'createdAt'],
    });

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    const teams = await this.teamUserRepository.find({
      where: { userId: user.id },
      relations: ['team'],
    });

    return {
      ...user,
      isAdmin: user.role === ROLES.ADMIN,
      teams: teams.map((tu) => ({
        id: tu.team.id,
        name: tu.team.name,
        role: tu.role,
      })),
    };
  }
}

