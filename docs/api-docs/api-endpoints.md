# Trace Pilot 服务端 API 接口清单

本文档列出当前服务端所有可用的 HTTP 接口，便于查阅与对接。详细请求体、响应体及在线调试请使用 **Swagger**：访问 `{BASE_URL}/api-docs`。

**约定说明：**

- **基准路径**：所有接口均以全局前缀 `/api` 开头，完整 URL 形如：`{BASE_URL}/api/...`
- **路径参数**：路径中的 `:param`（如 `:websiteId`、`:reportId`）为动态参数，调用时需替换为实际值

---

## 1. Root

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api` | Root endpoint - 禁止访问 |
| GET | `/api/health` | Health check endpoint |

---

## 2. 认证

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/auth/captcha` | 获取验证码 |
| POST | `/api/auth/login` | 用户登录 |
| POST | `/api/auth/verify` | 验证 token 并获取用户信息 |
| POST | `/api/auth/logout` | 用户登出 |
| POST | `/api/auth/sso` | SSO 认证 |
| GET | `/api/auth/ticket-login` | 免密登录（CAS ticket），Query: `ticket`（必填） |

---

## 3. 当前用户

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/me` | 获取当前用户信息 |
| POST | `/api/me/password` | 修改密码 |
| GET | `/api/me/websites` | 获取当前用户的网站列表 |
| GET | `/api/me/teams` | 获取当前用户的团队列表 |

**Query 参数（列表类接口）：** `page`、`pageSize`、`includeTeams`（仅 websites）可选。

---

## 4. 配置

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/config` | 获取系统配置 |

---

## 5. 分享

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/share/:shareId` | 获取分享数据 |

---

## 6. 数据上报 / 心跳

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/send` | 数据上报接口 |
| GET | `/api/heartbeat` | 心跳检测 |

### AI 开发可观测（IDE / 插件 / CLI）

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/telemetry/ai-dev/events` | AI 开发可观测事件 **批量**上报（JWT 豁免，无需登录）。入参为 `events` 数组。详见 [telemetry-ai-dev-ingest.md](./telemetry-ai-dev-ingest.md) |

---

## 7. 脚本

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/script.js` | 追踪脚本 |
| GET | `/api/scripts/telemetry` | Telemetry 脚本 |

---

## 8. 即席查询

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/admin/query` | 执行即席查询（仅 SELECT，密钥鉴权）。详见 [adhoc-query-api.md](../adhoc-query-api.md) |

---

## 9. 管理员

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/admin/websites` | 获取所有网站列表（管理员） |
| GET | `/api/admin/users` | 获取所有用户列表（管理员） |
| GET | `/api/admin/teams` | 获取所有团队列表（管理员） |

**Query 参数：** `page`、`pageSize`、`search`、`orderBy`、`sortDescending` 可选。

---

## 10. 用户管理

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/users` | 获取用户列表 |
| GET | `/api/users/:userId` | 获取单个用户信息 |
| POST | `/api/users` | 创建用户 |
| POST | `/api/users/:userId` | 更新用户信息 |
| DELETE | `/api/users/:userId` | 删除用户 |
| GET | `/api/users/:userId/websites` | 获取用户的网站列表 |
| GET | `/api/users/:userId/teams` | 获取用户的团队列表 |

**Query 参数（列表类）：** `page`、`pageSize`、`search`、`orderBy`、`sortDescending`；`userId/websites` 支持 `includeTeams`。

---

## 11. 网站管理

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/websites` | 获取网站列表 |
| GET | `/api/websites/:websiteId` | 获取单个网站信息 |
| POST | `/api/websites` | 创建网站 |
| POST | `/api/websites/:websiteId` | 更新网站信息 |
| DELETE | `/api/websites/:websiteId` | 删除网站 |
| POST | `/api/websites/:websiteId/reset` | 重置网站数据 |
| POST | `/api/websites/:websiteId/transfer` | 转移网站 |
| GET | `/api/websites/:websiteId/stats` | 获取网站统计 |
| GET | `/api/websites/:websiteId/daterange` | 获取网站日期范围 |
| GET | `/api/websites/:websiteId/active` | 获取活跃访客数 |
| GET | `/api/websites/:websiteId/pageviews` | 获取页面浏览量统计 |
| GET | `/api/websites/:websiteId/sessions/weekly` | 获取每周流量 |
| GET | `/api/websites/:websiteId/sessions/stats` | 获取会话统计 |
| GET | `/api/websites/:websiteId/sessions` | 获取会话列表 |
| GET | `/api/websites/:websiteId/sessions/:sessionId` | 获取单个会话详情 |
| GET | `/api/websites/:websiteId/events` | 获取事件列表 |
| GET | `/api/websites/:websiteId/events/series` | 获取事件统计系列数据 |
| GET | `/api/websites/:websiteId/metrics` | 获取指标数据 |
| GET | `/api/websites/:websiteId/metrics/expanded` | 获取展开的指标数据 |
| GET | `/api/websites/:websiteId/values` | 获取值列表 |
| GET | `/api/websites/:websiteId/sessions/:sessionId/activity` | 获取会话活动 |
| GET | `/api/websites/:websiteId/sessions/:sessionId/properties` | 获取会话属性 |
| GET | `/api/websites/:websiteId/event-data/events` | 获取事件数据事件列表 |
| GET | `/api/websites/:websiteId/event-data/stats` | 获取事件数据统计 |
| GET | `/api/websites/:websiteId/event-data/properties` | 获取事件数据属性 |
| GET | `/api/websites/:websiteId/event-data/values` | 获取事件数据值 |
| GET | `/api/websites/:websiteId/event-data/fields` | 获取事件数据字段 |
| GET | `/api/websites/:websiteId/event-data/:eventId` | 获取事件数据详情 |
| GET | `/api/websites/:websiteId/session-data/properties` | 获取会话数据属性 |
| GET | `/api/websites/:websiteId/session-data/values` | 获取会话数据值 |
| GET | `/api/websites/:websiteId/export` | 导出数据 |

**常用 Query 参数：** 列表类支持 `page`、`pageSize`、`search`；统计类常用 `startAt`、`endAt`、`unit`、`timezone`；metrics 还支持 `type`（必填）、`limit`、`offset`、`path`、`referrer`、`title`、`country`、`browser`、`os`、`device` 等。详见 Swagger。

### Web Watch 公开数据（免登录）

线上 **web-watch** 与本仓库同步部署时，对外提供与上表 **`stats` / `events` / `sessions` 列表** 等价的数据能力，**无需 JWT**，路径为：

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/public/web-watch/:websiteId` | Query **`data`** 必填，取值：`stats`、`events`、`sessions`，分别对应 `/api/websites/:websiteId/stats`、`/events`、`/sessions` 的数据逻辑。其余参数与同能力原接口一致（如 `startAt`、`endAt`、`page`、`pageSize`、`search`、`eventType`、`user_name`、`tenant_name` 等）；`unit`、`timezone` 可带，列表类接口行为与原接口一致。 |

**示例：** `{BASE_URL}/api/public/web-watch/{websiteId}?data=events&startAt=...&endAt=...`

**响应：** 经全局拦截器包装为 `{ code, message, data }`；`events` / `sessions` 返回体内部仍包含列表字段 `data`（数组），解析时注意嵌套。

**安全说明：** 持有 `websiteId` 即可拉取统计，生产环境建议配合网关 ACL、固定密钥或内网访问策略。

---

## 12. 分段管理

路径前缀：`/api/websites/:websiteId/segments`，即所有接口均需先指定 `websiteId`。

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/websites/:websiteId/segments` | 获取分段列表 |
| GET | `/api/websites/:websiteId/segments/:segmentId` | 获取单个分段 |
| POST | `/api/websites/:websiteId/segments/:segmentId` | 更新分段（POST 方法） |
| PUT | `/api/websites/:websiteId/segments/:segmentId` | 更新分段 |
| POST | `/api/websites/:websiteId/segments` | 创建分段 |
| DELETE | `/api/websites/:websiteId/segments/:segmentId` | 删除分段 |

**Query 参数（列表）：** `type`、`page`、`pageSize`、`search` 可选。

---

## 13. 报告管理

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/reports` | 获取报告列表 |
| POST | `/api/reports` | 创建报告 |
| POST | `/api/reports/breakdown` | 获取分解报告数据 |
| POST | `/api/reports/journey` | 获取旅程报告数据 |
| POST | `/api/reports/attribution` | 获取归因报告数据 |
| POST | `/api/reports/funnel` | 获取漏斗报告数据 |
| POST | `/api/reports/goal` | 获取目标报告数据 |
| POST | `/api/reports/revenue` | 获取收入报告数据 |
| POST | `/api/reports/utm` | 获取 UTM 报告数据 |
| POST | `/api/reports/retention` | 获取留存报告数据 |
| GET | `/api/reports/:reportId` | 获取单个报告 |
| PUT | `/api/reports/:reportId` | 更新报告 |
| POST | `/api/reports/:reportId` | 更新报告（POST 方法，兼容原项目） |
| DELETE | `/api/reports/:reportId` | 删除报告 |

**Query 参数（列表）：** `websiteId`（必填）、`type`、`page`、`pageSize`、`search` 可选。

---

## 14. 链接管理

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/links/q/:slug` | 链接重定向（公开接口） |
| GET | `/api/links` | 获取链接列表 |
| GET | `/api/links/:linkId` | 获取单个链接信息 |
| POST | `/api/links` | 创建链接 |
| POST | `/api/links/:linkId` | 更新链接信息 |
| DELETE | `/api/links/:linkId` | 删除链接 |

**Query 参数（列表）：** `page`、`pageSize`、`search` 可选。

---

## 15. 像素管理

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/pixels/p/:slug` | 像素追踪（公开接口） |
| GET | `/api/pixels` | 获取像素列表 |
| GET | `/api/pixels/:pixelId` | 获取单个像素信息 |
| POST | `/api/pixels` | 创建像素 |
| POST | `/api/pixels/:pixelId` | 更新像素信息 |
| DELETE | `/api/pixels/:pixelId` | 删除像素 |

**Query 参数（列表）：** `page`、`pageSize`、`search` 可选。

---

## 16. 团队管理

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/teams` | 获取团队列表 |
| POST | `/api/teams` | 创建团队 |
| POST | `/api/teams/join` | 加入团队 |
| GET | `/api/teams/:teamId/users` | 获取团队成员列表 |
| POST | `/api/teams/:teamId/users` | 添加团队成员 |
| GET | `/api/teams/:teamId/users/:userId` | 获取团队成员信息 |
| POST | `/api/teams/:teamId/users/:userId` | 更新团队成员角色 |
| DELETE | `/api/teams/:teamId/users/:userId` | 删除团队成员 |
| GET | `/api/teams/:teamId/websites` | 获取团队网站列表 |
| GET | `/api/teams/:teamId/links` | 获取团队链接列表 |
| GET | `/api/teams/:teamId/pixels` | 获取团队像素列表 |
| PUT | `/api/teams/:teamId` | 更新团队信息 |
| POST | `/api/teams/:teamId` | 更新团队信息（POST 方法，兼容原项目） |
| DELETE | `/api/teams/:teamId` | 删除团队 |
| GET | `/api/teams/:teamId` | 获取单个团队信息 |

**Query 参数（列表类）：** `page`、`pageSize`、`search`、`orderBy`、`sortDescending` 等可选，详见 Swagger。

---

## 17. 埋点字典

路径前缀：`/api/tracking`。

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/tracking/events` | 按 website_id 获取埋点列表 |
| GET | `/api/tracking/events/search` | 模糊搜索埋点 |
| GET | `/api/tracking/events/by-key` | 根据 website_id + event_key 查询 |
| POST | `/api/tracking/events/batch` | 批量 key 查询（SDK / BI） |
| GET | `/api/tracking/events/:id` | 根据 id 查询埋点信息 |
| POST | `/api/tracking/events` | 新增埋点事件 |
| PUT | `/api/tracking/events/:id` | 修改埋点事件（允许修改 event_key） |
| DELETE | `/api/tracking/events/:id` | 软删除埋点事件 |
| POST | `/api/tracking/events/:id/status` | 生命周期状态变更 |
| POST | `/api/tracking/events/:id/disable` | 停用埋点事件（deprecated） |
| POST | `/api/tracking/events/:id/enable` | 启用埋点事件（active） |
| GET | `/api/tracking/events/:eventKey/params` | 查询埋点参数字典 |
| POST | `/api/tracking/events/:eventKey/params` | 新增埋点参数 |
| POST | `/api/tracking/validate` | Key 校验（CI / SDK 用） |
| GET | `/api/tracking/dict` | 字典全量同步 |
| GET | `/api/tracking/dict/events` | 获取埋点映射（按 website_id） |
| GET | `/api/tracking/dict/keys` | 获取生效埋点 Key 列表 |
| GET | `/api/tracking/audit` | 审计日志 |

**常用 Query 参数：** `website_id`（多数为必填）、`page`、`page_size`、`keyword`、`search`、`status`、`event_type`、`event_key`、`updated_after`、`action` 等，详见 Swagger。

---

## 18. 实时数据

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/realtime/:websiteId` | 获取实时数据 |

**Query 参数：** `startAt`、`endAt` 可选。

---

## 19. 批量操作

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/batch` | 批量数据上报 |

---

## 20. AI 千问代理

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/ai/text-generation` | 千问文本生成（代理）。百炼 OpenAI 兼容接口（compatible-mode），默认模型 qwen3.5-plus。请求体为 OpenAI 格式：`model`、`messages`、`temperature`、`top_p`；可选 `stream: true` 开启 SSE 流式返回以降低首字延迟。非流式时响应为 `{ data: { choices[0].message.content, ... }, code, message }`；流式时 `Content-Type: text/event-stream`，每行 `data: <JSON chunk>`，结束为 `data: [DONE]`。需配置 `DASHSCOPE_API_KEY`。 |

---

以上为当前服务端所有可用接口。请求体、响应结构及更多参数说明请以 Swagger（`/api-docs`）为准。
