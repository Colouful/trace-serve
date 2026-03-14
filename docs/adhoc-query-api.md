# 即席查询接口使用文档

## 1. 接口概述

即席查询接口通过**密钥**鉴权执行**只读** MySQL 语句并返回查询结果，**无需登录**。适用于数据排查、报表核对、脚本/Agent 调用等场景。

**约束说明：**

- 鉴权方式：请求头携带 **密钥**（`X-Adhoc-Query-Key`），与各环境配置的 `ADHOC_QUERY_SECRET` 一致即可调用，无需 JWT 或管理员账号
- 仅支持**只读** SQL：`SELECT`、`SHOW`、`DESCRIBE`、`DESC`、`EXPLAIN`
- 单条 SQL 长度不超过 **10000** 字符
- 结果集最多返回 **5000** 行，超出部分在服务端截断

---

## 2. 鉴权说明

- 请求头需携带 **即席查询密钥**：`X-Adhoc-Query-Key: <密钥>`
- 密钥与当前环境配置文件（`.env` / `.env.pre` / `.env.prod`）中的 **`ADHOC_QUERY_SECRET`** 必须一致，否则返回 `401 Unauthorized`
- **无需登录**：不校验 JWT，不校验用户角色，仅校验上述请求头密钥

---

## 3. 请求说明

| 项目 | 说明 |
|------|------|
| 方法 | `POST` |
| URL | `/api/admin/query`（项目已配置全局前缀 `api`） |
| 请求头 | `Content-Type: application/json`；`X-Adhoc-Query-Key: <密钥>`（必填，与当前环境 `ADHOC_QUERY_SECRET` 一致） |
| Body | `{ "query": "SELECT ..." }`，`query` 必填、字符串、最大 10000 字符；可选分页参数见下表 |

**Body 字段：**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `query` | string | 是 | MySQL 只读 SQL，最大 10000 字符 |
| `pageNum` | number | 否 | 页码，从 1 开始；与 `pageSize` 均省略时不分页，返回全部结果（仍受 5000 行上限） |
| `pageSize` | number | 否 | 每页条数，1～500；与 `pageNum` 均省略时不分页；只传其一则未传的用默认值（pageNum 默认 1，pageSize 默认 20） |

---

## 4. 支持的 SQL 类型与限制

| 类型 | 说明 |
|------|------|
| 允许 | `SELECT`、`SHOW`、`DESCRIBE`、`DESC`、`EXPLAIN`（去掉注释与首尾空白后，首词需为以上之一） |
| 禁止 | `INSERT`、`UPDATE`、`DELETE`、`DROP`、`CREATE`、`ALTER` 等写操作与 DDL |
| 结果集 | 最多返回 5000 行 |
| SQL 长度 | `query` 字段不超过 10000 字符 |

---

## 5. 响应说明

**成功：** HTTP `200`。

- **未传分页参数**（未传 `pageNum` 且未传 `pageSize`）：与原有行为一致，仅返回 `data`（最多 5000 行）。

```json
{
  "data": [
    { "col1": "value1", "col2": 123 },
    { "col1": "value2", "col2": 456 }
  ]
}
```

- **传入任一分页参数**：对本次查询结果做应用层分页，响应体包含 `data`（当前页）、`total`、`pageNum`、`pageSize`。  
  **注意：** `total` 为本次执行结果在截断前的条数（因服务端最多保留 5000 行，可能小于全表真实总行数）；若需精确总数请在 SQL 中自行 `COUNT`。

```json
{
  "data": [
    { "col1": "value1", "col2": 123 }
  ],
  "total": 100,
  "pageNum": 1,
  "pageSize": 20
}
```

**常见错误：**

| HTTP | 场景 |
|------|------|
| 401 | 未携带 `X-Adhoc-Query-Key`、密钥错误、或服务未配置 `ADHOC_QUERY_SECRET` |
| 400 | `query` 为空、超长、或非只读 SQL、或 SQL 执行报错 |

错误响应体由项目统一异常过滤器返回，通常包含 `message` 等字段。

**前端使用说明（全局响应包装）：** 接口实际 HTTP 响应会被统一包装为 `{ data, code, message }`。因此：
- 行数据数组在 **`response.data.data`**（分页时为当前页行数据，未分页时为全部行数据）。
- 分页信息在 **`response.data.total`**、**`response.data.pageNum`**、**`response.data.pageSize`**。
- 请勿对 `response.data` 直接使用数组方法（如 `.slice()`），应使用 `response.data.data` 作为列表数据。

---

## 6. 一键可复制示例（Agent / 脚本直用）

以下示例可直接复制使用，仅需替换 `BASE_URL` 与 `ADHOC_QUERY_KEY`（即当前环境的 `ADHOC_QUERY_SECRET` 值）。

### 6.1 cURL（单行，便于脚本/Agent 调用）

```bash
curl -X POST "https://your-domain.com/api/admin/query" -H "Content-Type: application/json" -H "X-Adhoc-Query-Key: YOUR_ADHOC_QUERY_SECRET" -d '{"query":"SELECT 1 AS n"}'
```

### 6.2 cURL（多行，可读性更好）

```bash
curl -X POST "https://your-domain.com/api/admin/query" \
  -H "Content-Type: application/json" \
  -H "X-Adhoc-Query-Key: YOUR_ADHOC_QUERY_SECRET" \
  -d '{"query":"SELECT 1 AS n"}'
```

### 6.3 带多行 SQL 的 cURL（Agent 可直接替换 query 内容）

```bash
curl -X POST "https://your-domain.com/api/admin/query" \
  -H "Content-Type: application/json" \
  -H "X-Adhoc-Query-Key: YOUR_ADHOC_QUERY_SECRET" \
  -d '{"query":"SELECT id, name FROM users LIMIT 10"}'
```

### 6.3.1 分页请求示例（pageNum / pageSize）

传入 `pageNum`、`pageSize` 后，服务端先执行 SQL，再对结果集分页返回；`total` 为当前结果集长度（最多 5000）。

```bash
curl -X POST "https://your-domain.com/api/admin/query" \
  -H "Content-Type: application/json" \
  -H "X-Adhoc-Query-Key: YOUR_ADHOC_QUERY_SECRET" \
  -d '{"query":"SELECT id, name FROM users","pageNum":1,"pageSize":20}'
```

### 6.4 使用环境变量的 Shell 示例（一键复制后改变量即可执行）

```bash
BASE_URL="https://your-domain.com"
ADHOC_QUERY_KEY="e1dfb7568f1da3dda12b2b7c9542dfbedc5d64f5fd88615796e99815ff9b50a1"
QUERY='SELECT 1 AS n'

curl -s -X POST "${BASE_URL}/api/admin/query" \
  -H "Content-Type: application/json" \
  -H "X-Adhoc-Query-Key: ${ADHOC_QUERY_KEY}" \
  -d "{\"query\":\"${QUERY}\"}"
```

### 6.5 Node.js / fetch（Agent 可嵌入脚本）

```javascript
const BASE_URL = 'https://your-domain.com';
const ADHOC_QUERY_KEY = 'YOUR_ADHOC_QUERY_SECRET';
const query = 'SELECT 1 AS n';

const res = await fetch(`${BASE_URL}/api/admin/query`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'X-Adhoc-Query-Key': ADHOC_QUERY_KEY,
  },
  body: JSON.stringify({ query }),
});
const json = await res.json();
console.log(json.data);

// 分页：传 pageNum / pageSize 后响应含 total、pageNum、pageSize
const resPaged = await fetch(`${BASE_URL}/api/admin/query`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'X-Adhoc-Query-Key': ADHOC_QUERY_KEY,
  },
  body: JSON.stringify({ query, pageNum: 1, pageSize: 20 }),
});
const jsonPaged = await resPaged.json();
console.log(jsonPaged.total, jsonPaged.data);
```

### 6.6 占位符说明（替换后即可给 Agent 使用）

| 占位符 | 说明 |
|--------|------|
| `https://your-domain.com` | 替换为实际服务根地址（如 `http://localhost:3000`） |
| `YOUR_ADHOC_QUERY_SECRET` | 替换为当前环境配置的即席查询密钥（与 .env 中 `ADHOC_QUERY_SECRET` 一致；本地/pre/线上密钥不同，见运维或配置） |
| `SELECT 1 AS n` / `SELECT id, name FROM users LIMIT 10` | 替换为任意符合「只读」要求的 MySQL 语句 |

---

## 7. 其他说明

- 若项目已启用 Swagger，可访问 **「即席查询」** 分组查看并在线调试该接口（如 `/api-docs`）。
- 安全建议：妥善保管各环境的 `ADHOC_QUERY_SECRET`，不要泄露或提交到代码库；避免在生产环境执行未审核的复杂或重查询。
