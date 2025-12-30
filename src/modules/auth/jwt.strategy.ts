import { Injectable, UnauthorizedException, Logger } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  private readonly logger = new Logger(JwtStrategy.name);
  
  constructor(private configService: ConfigService) {
    const secret = configService.get<string>('JWT_SECRET', 'your-secret-key');
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: secret,
    });
    this.logger.debug(`JWT Strategy initialized with secret: ${secret.substring(0, 10)}...`);
  }

  async validate(payload: any) {
    this.logger.debug(`Validating JWT payload: ${JSON.stringify(payload)}`);
    
    if (!payload.userId) {
      this.logger.warn('JWT payload missing userId');
      this.logger.warn(`JWT payload content: ${JSON.stringify(payload)}`);
      throw new UnauthorizedException('Invalid token payload');
    }
    
    const role = payload.role || 'user';
    this.logger.debug(`JWT validation successful for user: ${payload.userId}, role: ${role}`);
    return { 
      userId: payload.userId, 
      role: role,
      isAdmin: role === 'admin',
    };
  }
}

