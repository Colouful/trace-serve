import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { ROLES } from '../../constant/Roles';

@Injectable()
export class PermissionsGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      throw new ForbiddenException('User not authenticated');
    }

    // 将用户信息附加到请求对象
    request.user = {
      ...user,
      isAdmin: user.role === ROLES.ADMIN,
    };

    return true;
  }
}
