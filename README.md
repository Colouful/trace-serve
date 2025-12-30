# Trace Pilot Server

这是从Next.js项目中抽离出来的后端服务，使用NestJS框架重构。

## 项目结构

```
trace-pilot-serve/
├── src/
│   ├── app.module.ts          # 应用主模块
│   ├── app.controller.ts      # 应用控制器
│   ├── app.service.ts         # 应用服务
│   ├── main.ts                # 应用入口
│   ├── common/                # 通用工具和装饰器
│   ├── constant/              # 常量定义
│   ├── core/                  # 核心功能（过滤器、守卫、拦截器、中间件）
│   ├── interceptors/          # 拦截器
│   └── redis/                 # Redis缓存模块
├── test/                      # 测试文件
└── package.json
```

## 已清理的内容

- ✅ 删除了所有业务代码目录（services/）
- ✅ 删除了@fePlugin目录
- ✅ 清理了app.module.ts中的业务模块导入
- ✅ 保留了框架基础结构

## 环境变量配置

创建 `.env` 文件：

```env
# 数据库配置
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_DATABASE=trace_pilot
DB_AUTO_LOAD_ENTITIES=true

# Redis配置（如果需要）
REDIS_HOST=localhost
REDIS_PORT=6379

# JWT配置（后续添加）
JWT_SECRET=your-secret-key
```

## 启动项目

```bash
# 安装依赖
npm install

# 开发模式
npm run start:dev

# 生产模式
npm run build
npm run start:prod
```

## 下一步工作

1. 迁移Next.js项目中的API路由到NestJS
2. 配置JWT认证策略
3. 创建业务模块和实体
4. 实现API端点
