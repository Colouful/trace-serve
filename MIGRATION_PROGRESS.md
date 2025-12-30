# 迁移进度文档

## 已完成的工作

### 1. 项目清理 ✅
- ✅ 删除了所有业务代码目录（services/）
- ✅ 删除了@fePlugin目录
- ✅ 清理了app.module.ts，移除了业务模块导入
- ✅ 保留了框架基础结构

### 2. TypeORM实体创建 ✅
已创建所有核心实体，替代Prisma模型：

- ✅ `User` - 用户实体
- ✅ `Website` - 网站实体
- ✅ `Team` - 团队实体
- ✅ `TeamUser` - 团队成员实体
- ✅ `Link` - 链接实体
- ✅ `Pixel` - 像素实体
- ✅ `Session` - 会话实体
- ✅ `WebsiteEvent` - 网站事件实体
- ✅ `EventData` - 事件数据实体
- ✅ `SessionData` - 会话数据实体
- ✅ `Report` - 报告实体
- ✅ `Segment` - 分段实体
- ✅ `Revenue` - 收入实体

所有实体都包含：
- 正确的字段映射（@Column装饰器）
- 索引定义（@Index装饰器）
- 关系定义（@ManyToOne, @OneToMany）
- 软删除支持（@DeleteDateColumn）

### 3. 认证模块 ✅
- ✅ `AuthModule` - 认证模块
- ✅ `AuthService` - 认证服务（登录、验证、登出）
- ✅ `AuthController` - 认证控制器
- ✅ `JwtStrategy` - JWT策略
- ✅ `LoginDto` - 登录DTO
- ✅ 已集成到app.module.ts

**API端点：**
- `POST /api/auth/login` - 用户登录
- `POST /api/auth/verify` - 验证token并获取用户信息
- `POST /api/auth/logout` - 用户登出

### 4. 配置模块 ✅
- ✅ `ConfigModule` - 配置模块
- ✅ `ConfigController` - 配置控制器
- ✅ `GET /api/config` - 获取系统配置

### 5. 常量定义 ✅
- ✅ `Roles.ts` - 角色常量定义

## 待完成的工作

### 1. 用户管理模块
- [ ] UsersModule
- [ ] UsersService
- [ ] UsersController
- [ ] 用户CRUD操作
- [ ] 用户查询和分页

### 2. 网站管理模块
- [ ] WebsitesModule
- [ ] WebsitesService
- [ ] WebsitesController
- [ ] 网站CRUD操作
- [ ] 网站统计查询

### 3. 团队管理模块
- [ ] TeamsModule
- [ ] TeamsService
- [ ] TeamsController
- [ ] 团队CRUD操作
- [ ] 团队成员管理

### 4. 链接和像素模块
- [ ] LinksModule
- [ ] PixelsModule
- [ ] 链接和像素的CRUD操作

### 5. 报告模块
- [ ] ReportsModule
- [ ] 各种报告查询（attribution, breakdown, funnel, goal, journey, retention, revenue, utm）

### 6. 实时数据模块
- [ ] RealtimeModule
- [ ] 实时数据查询

### 7. 数据上报模块
- [ ] SendModule
- [ ] 数据接收和处理

### 8. 分享模块
- [ ] ShareModule
- [ ] 分享链接功能

## 技术栈

- **框架**: NestJS
- **ORM**: TypeORM（替代Prisma）
- **数据库**: MySQL
- **认证**: JWT (Passport)
- **缓存**: Redis (ioredis)
- **API文档**: Swagger

## 环境变量配置

需要在`.env`文件中配置：

```env
# 数据库配置
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_DATABASE=trace_pilot
DB_AUTO_LOAD_ENTITIES=true

# JWT配置
JWT_SECRET=your-secret-key

# Redis配置（可选）
REDIS_HOST=localhost
REDIS_PORT=6379

# 应用配置
CLOUD_MODE=false
PRIVATE_MODE=false
DISABLE_TELEMETRY=false
DISABLE_UPDATES=false
FAVICON_URL=https://icons.duckduckgo.com/ip3/{{domain}}.ico
LINKS_URL=http://localhost:3000/q
PIXELS_URL=http://localhost:3000/p
TRACKER_SCRIPT_NAME=
```

## 下一步

1. 创建用户管理模块
2. 创建网站管理模块
3. 逐步迁移其他API端点

