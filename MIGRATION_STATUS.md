# 迁移状态文档

## ✅ 已完成的核心模块

### 1. 认证模块 (AuthModule) ✅
- ✅ 用户登录 (`POST /api/auth/login`)
- ✅ Token验证 (`POST /api/auth/verify`)
- ✅ 用户登出 (`POST /api/auth/logout`)
- ✅ JWT策略和守卫

### 2. 配置模块 (ConfigModule) ✅
- ✅ 获取系统配置 (`GET /api/config`)

### 3. 用户管理模块 (UsersModule) ✅
- ✅ 获取用户列表 (`GET /api/users`)
- ✅ 获取单个用户 (`GET /api/users/:userId`)
- ✅ 创建用户 (`POST /api/users`)
- ✅ 更新用户 (`POST /api/users/:userId`)
- ✅ 删除用户 (`DELETE /api/users/:userId`)
- ✅ 权限检查（canCreateUser, canViewUser, canUpdateUser, canDeleteUser）

### 4. 当前用户模块 (MeModule) ✅
- ✅ 获取当前用户信息 (`GET /api/me`)
- ✅ 修改密码 (`POST /api/me/password`)

### 5. 网站管理模块 (WebsitesModule) ✅
- ✅ 获取网站列表 (`GET /api/websites`)
- ✅ 获取单个网站 (`GET /api/websites/:websiteId`)
- ✅ 创建网站 (`POST /api/websites`)
- ✅ 更新网站 (`POST /api/websites/:websiteId`)
- ✅ 删除网站 (`DELETE /api/websites/:websiteId`)
- ✅ 重置网站数据 (`POST /api/websites/:websiteId/reset`)
- ✅ 转移网站 (`POST /api/websites/:websiteId/transfer`)
- ✅ 权限检查（canViewWebsite, canCreateWebsite, canUpdateWebsite, canDeleteWebsite等）

### 6. 团队管理模块 (TeamsModule) ✅
- ✅ 获取团队列表 (`GET /api/teams`)
- ✅ 获取单个团队 (`GET /api/teams/:teamId`)
- ✅ 创建团队 (`POST /api/teams`)
- ✅ 更新团队 (`POST /api/teams/:teamId`)
- ✅ 删除团队 (`DELETE /api/teams/:teamId`)
- ✅ 加入团队 (`POST /api/teams/join`)
- ✅ 权限检查（canCreateTeam, canViewTeam, canUpdateTeam, canDeleteTeam）

### 7. 管理员模块 (AdminModule) ✅
- ✅ 管理员用户列表 (`GET /api/admin/users`)
- ✅ 管理员网站列表 (`GET /api/admin/websites`)

## 🔄 待完成的模块

### 1. 团队用户管理
- [ ] 获取团队成员列表 (`GET /api/teams/:teamId/users`)
- [ ] 添加团队成员 (`POST /api/teams/:teamId/users`)
- [ ] 更新团队成员角色 (`POST /api/teams/:teamId/users/:userId`)
- [ ] 删除团队成员 (`DELETE /api/teams/:teamId/users/:userId`)

### 2. 团队网站管理
- [ ] 获取团队网站列表 (`GET /api/teams/:teamId/websites`)

### 3. 链接模块 (LinksModule)
- [ ] 获取链接列表 (`GET /api/links`)
- [ ] 创建链接 (`POST /api/links`)
- [ ] 更新链接 (`POST /api/links/:linkId`)
- [ ] 删除链接 (`DELETE /api/links/:linkId`)

### 4. 像素模块 (PixelsModule)
- [ ] 获取像素列表 (`GET /api/pixels`)
- [ ] 创建像素 (`POST /api/pixels`)
- [ ] 更新像素 (`POST /api/pixels/:pixelId`)
- [ ] 删除像素 (`DELETE /api/pixels/:pixelId`)

### 5. 报告模块 (ReportsModule)
- [ ] 获取报告列表 (`GET /api/reports`)
- [ ] 创建报告 (`POST /api/reports`)
- [ ] 更新报告 (`POST /api/reports/:reportId`)
- [ ] 删除报告 (`DELETE /api/reports/:reportId`)
- [ ] 获取报告结果 (`GET /api/reports/:reportId/result`)
- [ ] 各种报告类型：
  - [ ] Attribution报告
  - [ ] Breakdown报告
  - [ ] Funnel报告
  - [ ] Goal报告
  - [ ] Journey报告
  - [ ] Retention报告
  - [ ] Revenue报告
  - [ ] UTM报告

### 6. 实时数据模块 (RealtimeModule)
- [ ] 获取实时数据 (`GET /api/realtime/:websiteId`)

### 7. 数据上报模块 (SendModule)
- [ ] 数据上报 (`POST /api/send`)
- [ ] 心跳接口 (`GET /api/heartbeat`)

### 8. 分享模块 (ShareModule)
- [ ] 获取分享数据 (`GET /api/share/:shareId`)

### 9. 网站统计模块
- [ ] 获取网站统计 (`GET /api/websites/:websiteId/stats`)
- [ ] 获取网站日期范围 (`GET /api/websites/:websiteId/daterange`)

### 10. 其他辅助模块
- [ ] Batch操作 (`POST /api/batch`)
- [ ] 其他工具接口

## 📋 技术实现说明

### 数据库迁移
- ✅ 所有Prisma模型已转换为TypeORM实体
- ✅ 所有关系已正确定义
- ✅ 索引已正确设置
- ✅ 软删除支持已实现

### 权限系统
- ✅ 权限检查工具已创建 (`permissions.util.ts`)
- ✅ 角色常量已定义 (`Roles.ts`)
- ✅ 权限守卫已实现 (`PermissionsGuard`)
- ✅ 当前用户装饰器已创建 (`CurrentUser`)

### 工具函数
- ✅ UUID生成工具 (`uuid.util.ts`)
- ✅ 随机字符串生成 (`generate.util.ts`)
- ✅ 权限检查函数 (`permissions.util.ts`)

### 业务逻辑
- ✅ 所有业务逻辑已从Next.js API路由迁移到NestJS服务
- ✅ 权限检查逻辑保持一致
- ✅ 数据验证使用class-validator
- ✅ 错误处理使用NestJS异常

## 🚀 下一步工作

1. 完成团队用户管理功能
2. 创建链接和像素模块
3. 创建报告模块（最复杂）
4. 创建实时数据模块
5. 创建数据上报模块
6. 创建分享模块
7. 完成网站统计功能

## 📝 注意事项

- 所有API端点都使用JWT认证（除了登录和配置接口）
- 权限检查逻辑与原始Next.js项目保持一致
- 使用TypeORM替代Prisma，所有查询都已转换
- 支持云模式（CLOUD_MODE）的软删除
- 所有业务逻辑保持不变

