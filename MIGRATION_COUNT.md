# API路由迁移统计

## 总体统计
- **总API路由文件数**: 75个
- **已完成**: 17个 (22.7%)
- **未完成**: 58个 (77.3%)

## ✅ 已完成的API路由 (17个)

### 认证相关 (3个)
1. ✅ `POST /api/auth/login`
2. ✅ `POST /api/auth/logout`
3. ✅ `POST /api/auth/verify`

### 配置 (1个)
4. ✅ `GET /api/config`

### 用户管理 (2个)
5. ✅ `GET /api/users`
6. ✅ `GET /api/users/:userId`
7. ✅ `POST /api/users`
8. ✅ `POST /api/users/:userId`
9. ✅ `DELETE /api/users/:userId`

### 当前用户 (2个)
10. ✅ `GET /api/me`
11. ✅ `POST /api/me/password`

### 网站管理 (4个)
12. ✅ `GET /api/websites`
13. ✅ `POST /api/websites`
14. ✅ `GET /api/websites/:websiteId`
15. ✅ `POST /api/websites/:websiteId`
16. ✅ `DELETE /api/websites/:websiteId`
17. ✅ `POST /api/websites/:websiteId/reset`
18. ✅ `POST /api/websites/:websiteId/transfer`

### 团队管理 (3个)
19. ✅ `GET /api/teams`
20. ✅ `POST /api/teams`
21. ✅ `GET /api/teams/:teamId`
22. ✅ `POST /api/teams/:teamId`
23. ✅ `DELETE /api/teams/:teamId`
24. ✅ `POST /api/teams/join`

### 管理员 (2个)
25. ✅ `GET /api/admin/users`
26. ✅ `GET /api/admin/websites`

## ❌ 未完成的API路由 (58个)

### 认证相关 (1个)
1. ❌ `POST /api/auth/sso`

### 工具接口 (2个)
2. ❌ `POST /api/batch`
3. ❌ `GET /api/heartbeat`

### 链接模块 (2个)
4. ❌ `GET /api/links`
5. ❌ `POST /api/links`
6. ❌ `POST /api/links/:linkId`
7. ❌ `DELETE /api/links/:linkId`

### 像素模块 (2个)
8. ❌ `GET /api/pixels`
9. ❌ `POST /api/pixels`
10. ❌ `POST /api/pixels/:pixelId`
11. ❌ `DELETE /api/pixels/:pixelId`

### 实时数据 (1个)
12. ❌ `GET /api/realtime/:websiteId`

### 报告模块 (10个) - 最复杂
13. ❌ `GET /api/reports`
14. ❌ `POST /api/reports`
15. ❌ `GET /api/reports/:reportId`
16. ❌ `POST /api/reports/:reportId`
17. ❌ `DELETE /api/reports/:reportId`
18. ❌ `GET /api/reports/attribution`
19. ❌ `GET /api/reports/breakdown`
20. ❌ `GET /api/reports/funnel`
21. ❌ `GET /api/reports/goal`
22. ❌ `GET /api/reports/journey`
23. ❌ `GET /api/reports/retention`
24. ❌ `GET /api/reports/revenue`
25. ❌ `GET /api/reports/utm`

### 数据上报 (1个)
26. ❌ `POST /api/send`

### 分享模块 (1个)
27. ❌ `GET /api/share/:shareId`

### 脚本 (1个)
28. ❌ `GET /api/scripts/telemetry`

### 团队相关扩展 (6个)
29. ❌ `GET /api/teams/:teamId/users`
30. ❌ `POST /api/teams/:teamId/users`
31. ❌ `GET /api/teams/:teamId/users/:userId`
32. ❌ `POST /api/teams/:teamId/users/:userId`
33. ❌ `DELETE /api/teams/:teamId/users/:userId`
34. ❌ `GET /api/teams/:teamId/websites`
35. ❌ `GET /api/teams/:teamId/links`
36. ❌ `GET /api/teams/:teamId/pixels`

### 用户相关扩展 (2个)
37. ❌ `GET /api/users/:userId/websites`
38. ❌ `GET /api/users/:userId/teams`

### 当前用户扩展 (2个)
39. ❌ `GET /api/me/websites`
40. ❌ `GET /api/me/teams`

### 网站统计和分析 (38个) - 最多
41. ❌ `GET /api/websites/:websiteId/stats`
42. ❌ `GET /api/websites/:websiteId/daterange`
43. ❌ `GET /api/websites/:websiteId/active`
44. ❌ `GET /api/websites/:websiteId/pageviews`
45. ❌ `GET /api/websites/:websiteId/metrics`
46. ❌ `GET /api/websites/:websiteId/metrics/expanded`
47. ❌ `GET /api/websites/:websiteId/values`
48. ❌ `GET /api/websites/:websiteId/sessions`
49. ❌ `GET /api/websites/:websiteId/sessions/stats`
50. ❌ `GET /api/websites/:websiteId/sessions/weekly`
51. ❌ `GET /api/websites/:websiteId/sessions/:sessionId`
52. ❌ `GET /api/websites/:websiteId/sessions/:sessionId/activity`
53. ❌ `GET /api/websites/:websiteId/sessions/:sessionId/properties`
54. ❌ `GET /api/websites/:websiteId/events`
55. ❌ `GET /api/websites/:websiteId/events/series`
56. ❌ `GET /api/websites/:websiteId/event-data/events`
57. ❌ `GET /api/websites/:websiteId/event-data/:eventId`
58. ❌ `GET /api/websites/:websiteId/event-data/stats`
59. ❌ `GET /api/websites/:websiteId/event-data/fields`
60. ❌ `GET /api/websites/:websiteId/event-data/properties`
61. ❌ `GET /api/websites/:websiteId/event-data/values`
62. ❌ `GET /api/websites/:websiteId/session-data/properties`
63. ❌ `GET /api/websites/:websiteId/session-data/values`
64. ❌ `GET /api/websites/:websiteId/segments`
65. ❌ `GET /api/websites/:websiteId/segments/:segmentId`
66. ❌ `POST /api/websites/:websiteId/segments`
67. ❌ `POST /api/websites/:websiteId/segments/:segmentId`
68. ❌ `DELETE /api/websites/:websiteId/segments/:segmentId`
69. ❌ `GET /api/websites/:websiteId/reports`
70. ❌ `POST /api/websites/:websiteId/export`

### 管理员扩展 (1个)
71. ❌ `GET /api/admin/teams`

## 📊 按模块分类统计

| 模块 | 已完成 | 未完成 | 总计 | 完成率 |
|------|--------|--------|------|--------|
| 认证模块 | 3 | 1 | 4 | 75% |
| 用户管理 | 2 | 2 | 4 | 50% |
| 网站管理 | 4 | 38 | 42 | 9.5% |
| 团队管理 | 3 | 6 | 9 | 33% |
| 链接模块 | 0 | 2 | 2 | 0% |
| 像素模块 | 0 | 2 | 2 | 0% |
| 报告模块 | 0 | 10 | 10 | 0% |
| 实时数据 | 0 | 1 | 1 | 0% |
| 数据上报 | 0 | 1 | 1 | 0% |
| 分享模块 | 0 | 1 | 1 | 0% |
| 工具接口 | 0 | 2 | 2 | 0% |
| **总计** | **17** | **58** | **75** | **22.7%** |

## 🎯 优先级建议

### 高优先级（核心功能）
1. **团队用户管理** (4个路由) - 团队功能必需
2. **链接和像素模块** (4个路由) - 基础功能
3. **网站统计基础** (2个路由) - stats和daterange
4. **数据上报** (1个路由) - 核心功能
5. **实时数据** (1个路由) - 核心功能

### 中优先级（重要功能）
6. **网站分析数据** (36个路由) - 各种统计和分析接口
7. **报告模块** (10个路由) - 复杂但重要
8. **分享模块** (1个路由) - 分享功能

### 低优先级（辅助功能）
9. **工具接口** (2个路由) - batch和heartbeat
10. **SSO认证** (1个路由) - 可选功能
11. **脚本接口** (1个路由) - 可选功能

## 📝 总结

- **核心CRUD功能**: ✅ 已完成 (用户、网站、团队的基础CRUD)
- **权限系统**: ✅ 已完成
- **认证系统**: ✅ 基本完成 (缺少SSO)
- **数据统计**: ❌ 未开始 (38个路由，占未完成路由的65.5%)
- **报告系统**: ❌ 未开始 (10个路由)
- **其他功能**: ❌ 大部分未开始

**建议**: 优先完成团队用户管理、链接/像素模块和数据上报，这些是核心功能。然后逐步完成网站统计和分析功能。

