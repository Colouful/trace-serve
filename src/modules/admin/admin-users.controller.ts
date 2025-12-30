import {
  Controller,
  Get,
  Query,
  UseGuards,
  ForbiddenException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { UsersService } from '../users/users.service';
import { JwtAuthGuard } from '../../core/guard/jwt.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('管理员-用户管理')
@Controller('admin/users')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class AdminUsersController {
  constructor(private readonly usersService: UsersService) {}

  @ApiOperation({ summary: '获取所有用户列表（管理员）' })
  @Get()
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'pageSize', required: false, type: Number })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({ name: 'orderBy', required: false, type: String })
  @ApiQuery({ name: 'sortDescending', required: false, type: Boolean })
  async findAll(
    @Query('page') page?: number,
    @Query('pageSize') pageSize?: number,
    @Query('search') search?: string,
    @Query('orderBy') orderBy?: string,
    @Query('sortDescending') sortDescending?: boolean,
    @CurrentUser() user?: any,
  ) {
    if (!(await this.usersService.canViewUsers(user))) {
      throw new ForbiddenException();
    }

    return this.usersService.findAll(
      page ? Number(page) : 1,
      pageSize ? Number(pageSize) : 20,
      search,
      orderBy || 'createdAt',
      sortDescending !== undefined ? sortDescending === true : true,
    );
  }
}
