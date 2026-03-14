# AI查询历史 - RESTful API接口设计

## 概述

AI查询历史功能提供用户在AI数据分析页面的查询记录管理，采用双表结构存储：
- `ai_query_history` - 主表，存储历史记录列表（用于侧边栏快速加载）
- `ai_query_history_detail` - 详情表，存储完整SQL、参数、结果快照等

数据库表结构详见：[ai-query-history-schema.sql](../dbsql/ai-query-history-schema.sql)

---

## API接口清单

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/ai-query-history` | 创建查询历史记录 |
| GET | `/api/ai-query-history` | 获取查询历史列表 |
| GET | `/api/ai-query-history/:historyId` | 获取单条历史记录 |
| GET | `/api/ai-query-history/:historyId/details` | 获取历史记录的详细记录列表 |
| DELETE | `/api/ai-query-history/:historyId` | 软删除查询历史记录 |

---

## 1. 创建查询历史记录

### 请求

```http
POST /api/ai-query-history
Content-Type: application/json
Authorization: Bearer <token>
```

**请求体**：

```json
{
  "history": {
    "websiteId": "uuid",
    "userId": "uuid",
    "title": "昨日活跃用户查询",
    "question": "查询昨天的活跃用户数",
    "sqlPreview": "SELECT COUNT(DISTINCT user_id) FROM session WHERE...",
    "resultCount": 1250,
    "executionTime": 245
  },
  "detail": {
    "queryType": "ai_sql_query",
    "sqlStatement": "SELECT COUNT(DISTINCT user_id) FROM session WHERE created_at >= DATE_SUB(NOW(), INTERVAL 1 DAY)",
    "sqlExplanation": "统计昨天的独立访客数量",
    "parameters": {
      "timeRange": "yesterday",
      "metric": "active_users"
    },
    "resultSummary": {
      "total": 1,
      "columns": ["count"],
      "preview": [{ "count": 1250 }]
    },
    "aiInsights": "昨日活跃用户数为1250人，较前日增长15%",
    "status": "success",
    "executionTime": 245
  }
}
```

**字段说明**：

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| history.websiteId | string | 是 | 项目标识（UUID） |
| history.userId | string | 是 | 用户标识（UUID） |
| history.title | string | 否 | 查询历史标题 |
| history.question | string | 是 | 用户原始问题 |
| history.sqlPreview | string | 否 | SQL语句预览（前200字符） |
| history.resultCount | number | 否 | 查询结果条数，默认0 |
| history.executionTime | number | 否 | SQL执行时间（毫秒），默认0 |
| detail.queryType | string | 否 | 查询类型，默认"ai_sql_query" |
| detail.sqlStatement | string | 是 | 完整SQL语句 |
| detail.sqlExplanation | string | 否 | AI生成的SQL说明 |
| detail.parameters | object | 否 | 查询条件参数（JSON） |
| detail.resultSummary | object | 否 | 查询结果快照（JSON） |
| detail.aiInsights | string | 否 | AI生成的数据洞察 |
| detail.errorMessage | string | 否 | 错误信息（失败时） |
| detail.status | string | 否 | 执行状态：success/failed/timeout，默认success |
| detail.executionTime | number | 否 | SQL执行时间（毫秒），默认0 |

### 响应

**成功响应（201 Created）**：

```json
{
  "historyId": "uuid",
  "detailId": "uuid",
  "createdAt": "2026-03-13T10:30:00.000Z"
}
```

**错误响应（400 Bad Request）**：

```json
{
  "error": "Invalid request",
  "message": "websiteId and userId are required"
}
```

---

## 2. 获取查询历史列表

### 请求

```http
GET /api/ai-query-history?websiteId=xxx&userId=yyy&limit=50&offset=0
Authorization: Bearer <token>
```

**Query参数**：

| 参数 | 类型 | 必填 | 默认值 | 说明 |
|------|------|------|--------|------|
| websiteId | string | 是 | - | 项目标识 |
| userId | string | 是 | - | 用户标识 |
| limit | number | 否 | 50 | 返回条数限制 |
| offset | number | 否 | 0 | 偏移量（分页） |

### 响应

**成功响应（200 OK）**：

```json
{
  "data": [
    {
      "historyId": "uuid",
      "websiteId": "uuid",
      "userId": "uuid",
      "title": "昨日活跃用户查询",
      "question": "查询昨天的活跃用户数",
      "sqlPreview": "SELECT COUNT(DISTINCT user_id) FROM session WHERE...",
      "resultCount": 1250,
      "executionTime": 245,
      "createdAt": "2026-03-13T10:30:00.000Z",
      "updatedAt": "2026-03-13T10:30:00.000Z"
    }
  ],
  "total": 25,
  "limit": 50,
  "offset": 0
}
```

---

## 3. 获取单条历史记录

### 请求

```http
GET /api/ai-query-history/:historyId
Authorization: Bearer <token>
```

### 响应

**成功响应（200 OK）**：

```json
{
  "historyId": "uuid",
  "websiteId": "uuid",
  "userId": "uuid",
  "title": "昨日活跃用户查询",
  "question": "查询昨天的活跃用户数",
  "sqlPreview": "SELECT COUNT(DISTINCT user_id) FROM session WHERE...",
  "resultCount": 1250,
  "executionTime": 245,
  "createdAt": "2026-03-13T10:30:00.000Z",
  "updatedAt": "2026-03-13T10:30:00.000Z",
  "isDeleted": false
}
```

**错误响应（404 Not Found）**：

```json
{
  "error": "Not found",
  "message": "Query history not found"
}
```

---

## 4. 获取历史记录的详细记录列表

### 请求

```http
GET /api/ai-query-history/:historyId/details
Authorization: Bearer <token>
```

### 响应

**成功响应（200 OK）**：

```json
{
  "data": [
    {
      "detailId": "uuid",
      "historyId": "uuid",
      "queryType": "ai_sql_query",
      "sqlStatement": "SELECT COUNT(DISTINCT user_id) FROM session WHERE created_at >= DATE_SUB(NOW(), INTERVAL 1 DAY)",
      "sqlExplanation": "统计昨天的独立访客数量",
      "parameters": {
        "timeRange": "yesterday",
        "metric": "active_users"
      },
      "resultSummary": {
        "total": 1,
        "columns": ["count"],
        "preview": [{ "count": 1250 }]
      },
      "aiInsights": "昨日活跃用户数为1250人，较前日增长15%",
      "errorMessage": null,
      "status": "success",
      "executionTime": 245,
      "createdAt": "2026-03-13T10:30:00.000Z"
    }
  ],
  "total": 1
}
```

---

## 5. 软删除查询历史记录

### 请求

```http
DELETE /api/ai-query-history/:historyId
Authorization: Bearer <token>
```

### 响应

**成功响应（200 OK）**：

```json
{
  "message": "Query history deleted successfully",
  "historyId": "uuid"
}
```

**错误响应（404 Not Found）**：

```json
{
  "error": "Not found",
  "message": "Query history not found"
}
```

---

## 权限控制

所有接口均需要用户登录认证（Bearer Token）。

**访问控制规则**：
1. 用户只能访问自己创建的查询历史
2. 管理员可以访问所有用户的查询历史
3. 基于Website级别的权限控制，用户需要有对应项目的访问权限

---

## 数据清理策略

### 自动清理规则

1. **软删除超过90天的历史记录**（定时任务）：
```sql
UPDATE ai_query_history
SET is_deleted = 1
WHERE created_at < DATE_SUB(NOW(), INTERVAL 90 DAY)
  AND is_deleted = 0;
```

2. **物理删除超过180天的已软删除记录**（定时任务）：
```sql
-- 删除主表记录
DELETE FROM ai_query_history
WHERE is_deleted = 1
  AND updated_at < DATE_SUB(NOW(), INTERVAL 180 DAY);

-- 删除孤立的详情记录
DELETE FROM ai_query_history_detail
WHERE history_id NOT IN (SELECT history_id FROM ai_query_history);
```

---

## 性能优化建议

### 索引使用

1. **查询历史列表**（最常用）：
```sql
-- 使用复合索引：idx_website_user_updated
SELECT * FROM ai_query_history
WHERE website_id = ? AND user_id = ? AND is_deleted = 0
ORDER BY updated_at DESC
LIMIT 50;
```

2. **查询详细记录**：
```sql
-- 使用复合索引：idx_history_created
SELECT * FROM ai_query_history_detail
WHERE history_id = ?
ORDER BY created_at DESC;
```

### 缓存策略

- 历史记录列表可缓存5分钟（Redis）
- 详细记录可缓存10分钟（Redis）
- 缓存Key格式：`ai_query_history:{websiteId}:{userId}`

---

## 错误码说明

| HTTP状态码 | 错误码 | 说明 |
|-----------|--------|------|
| 400 | INVALID_REQUEST | 请求参数错误 |
| 401 | UNAUTHORIZED | 未授权，需要登录 |
| 403 | FORBIDDEN | 无权限访问 |
| 404 | NOT_FOUND | 资源不存在 |
| 500 | INTERNAL_ERROR | 服务器内部错误 |

---

## 使用示例

### 前端调用示例

```typescript
// 保存查询历史
async function saveQueryHistory(data: {
  history: Omit<QueryHistory, 'historyId' | 'createdAt' | 'updatedAt'>;
  detail: Omit<QueryHistoryDetail, 'detailId' | 'historyId' | 'createdAt'>;
}) {
  const response = await fetch('/api/ai-query-history', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) throw new Error('保存查询历史失败');
  return response.json();
}

// 获取查询历史列表
async function getQueryHistory(websiteId: string, userId: string) {
  const params = new URLSearchParams({
    websiteId,
    userId,
    limit: '50',
  });

  const response = await fetch(`/api/ai-query-history?${params}`, {
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  });

  if (!response.ok) throw new Error('获取查询历史失败');
  return response.json();
}
```

---

**文档版本**：V1.0
**创建时间**：2026-03-13
**维护人**：后端开发团队
**相关文档**：
- [数据库表结构](../dbsql/ai-query-history-schema.sql)
- [即席查询API](./adhoc-query-api.md)
- [API接口清单](./api-docs/api-endpoints.md)
