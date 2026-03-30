# AI 开发可观测 — 批量上报接口说明

面向 IDE 扩展、CLI、本地工具等客户端，将安装 / 执行 / 效果层埋点上报至服务端。与站点埋点 `/api/send` 独立，不校验网站域名。

**Swagger**：`{BASE_URL}/api-docs`，标签 **「AI开发可观测」**。

---

## 1. 请求概要

| 项 | 说明 |
|----|------|
| **Method** | `POST` |
| **Path** | `/api/telemetry/ai-dev/events` |
| **完整 URL** | `{BASE_URL}/api/telemetry/ai-dev/events`（全局前缀 `/api`） |
| **Content-Type** | `application/json` |
| **认证** | 无需 JWT；可选团队维度见下 |

### 1.1 可选 Header

| Header | 必填 | 说明 |
|--------|------|------|
| `X-Telemetry-Ingest-Key` | 否 | 团队上报密钥（明文仅传输）。服务端只存 **SHA-256** 十六进制到每条事件的 `tenant_key_hash`。与 body 中的 `ingestKey` 二选一或同时提供时，**优先 Header**。 |

---

## 2. 请求体（入参）

顶层 JSON 对象：

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `ingestKey` | string | 否 | 与 Header `X-Telemetry-Ingest-Key` 等价；长度建议 ≤512。 |
| `events` | **array** | **是** | 事件对象列表。**至少 1 条**，**最多 200 条**。 |

### 2.1 单条事件字段（`events[]`）

支持 **camelCase** 或部分字段 **snake_case**（见「别名」列）。**`eventName`（或 `event_name`）必填**，且必须在白名单内。

| 字段 | 别名 | 类型 | 必填 | 说明 |
|------|------|------|------|------|
| `eventName` | `event_name` | string | **是** | 事件名，见 §5 白名单 |
| `clientTs` | `client_ts` | number | 否 | 客户端毫秒时间戳 |
| `installationId` | `installation_id` | string | 否 | 匿名安装实例 ID，建议 UUID，≤64 |
| `sessionId` | `session_id` | string | 否 | 会话 ID，≤64 |
| `toolName` | `tool_name` | string | 否 | 如 `vscode-extension`，≤64 |
| `toolVersion` | `tool_version` | string | 否 | 版本号，≤32 |
| `durationMs` | `duration_ms` | number | 否 | 耗时（毫秒），整数 ≥0 |
| `success` | — | 0 \| 1 或 boolean | 否 | 是否成功 |
| `properties` | — | object | 否 | 主结构化元数据（JSON 对象根须为 object） |
| `otherJson` | `other_json` | object | 否 | 扩展 JSON，清洗策略与 `properties` 相同 |
| `allowCodeSample` | `allow_code_sample` | 0 \| 1 或 boolean | 否 | 是否显式同意与代码样本相关上报 |
| `codeSampleHash` | `code_sample_hash` | string | 否 | 仅哈希，≤64；**仅当** `allowCodeSample === 1` 时入库 |

### 2.2 数据边界

- `properties` 与 `other_json` 经清洗后 **序列化 UTF-8 合计 ≤ 16KB**。
- 以下 key 会在服务端 **递归剔除**（不区分大小写）：如 `source`、`code`、`snippet`、`diff`、`patch`、`file_content`、`email`、`phone`、`name`、`password`、`token`、`secret`、`apiKey`、`authorization` 等。
- JSON 对象最大深度 **6**。
- **不接收源码正文**；`codeSampleHash` 仅为哈希。

---

## 3. 响应（出参）

经全局 **`TransformInterceptor`** 包装后，HTTP 200 时典型结构为：

```json
{
  "code": 0,
  "message": "请求成功",
  "data": {
    "accepted": 2,
    "rejected": 0,
    "results": [
      { "index": 0, "status": "ok", "id": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx" },
      { "index": 1, "status": "ok", "id": "yyyyyyyy-yyyy-yyyy-yyyy-yyyyyyyyyyyy" }
    ]
  }
}
```

| `data` 字段 | 类型 | 说明 |
|-------------|------|------|
| `accepted` | number | 成功写入条数 |
| `rejected` | number | 拒绝条数 |
| `results` | array | 与 `events` 下标对齐的逐条结果 |
| `results[].index` | number | 对应请求数组下标 |
| `results[].status` | `"ok"` \| `"error"` | 本条是否入库成功 |
| `results[].id` | string | 仅 `status === "ok"` 时存在，服务端生成的 UUID |
| `results[].errorMessage` | string | 仅 `status === "error"` 时存在 |

**部分成功**：单条校验失败或写库失败 **不阻断** 同请求内其他事件。

---

## 4. HTTP 状态与错误

| 状态码 | 场景 |
|--------|------|
| **200** / **201** | 成功或部分成功上报（`TransformInterceptor` 包装 `code:0`）；Nest 对 POST 可能返回 **201** |
| **200** + `code: -1` | 顶层参数校验失败（如 `events` 为空、缺失）：全局 `HttpExceptionFilter` 将原 **400** 转为 **HTTP 200**，错误信息在 `message` |
| **400** | 若未经过上述过滤器时，校验失败可能直接 400 |
| **429** | 触发限流（本路由约 **120 次/分钟/默认桶**，以服务端配置为准） |

业务错误（单条）在 `results[].errorMessage` 中体现，例如：事件名不在白名单、`properties` 超体积、单条不是对象等。

### 4.1 自动化 curl 验收

仓库脚本（需本地服务已启动，且 DB 已执行 `dbsql/20260324_ai_dev_telemetry_event.sql`）：

```bash
export TELEMETRY_TEST_BASE_URL=http://127.0.0.1:你的端口
npm run test:telemetry:curl
```

等价：`bash scripts/curl-test-telemetry-ai-dev.sh`。覆盖：单条、批量 + Header Key、部分成功、snake_case、黑名单剥离、非法 `events`。

---

## 5. `eventName` 白名单

```
install_started
install_completed
package_selected
flow_selected
role_selected
flow_triggered
role_invoked
role_handoff
verification_passed
verification_failed
expert_skipped
usage_summary_generated
```

服务端会根据 `eventName` 推导 `layer`：`install` / `execution` / `effect` 并写入库表。

---

## 6. cURL 示例

### 6.1 单条事件

```bash
curl -sS -X POST "${BASE_URL}/api/telemetry/ai-dev/events" \
  -H "Content-Type: application/json" \
  -H "X-Telemetry-Ingest-Key: your-team-secret" \
  -d '{
    "events": [
      {
        "eventName": "install_started",
        "installationId": "550e8400-e29b-41d4-a716-446655440000",
        "toolName": "vscode-extension",
        "toolVersion": "1.0.0",
        "properties": { "level": "full", "profile": "default" }
      }
    ]
  }'
```

### 6.2 多条事件

```bash
curl -sS -X POST "${BASE_URL}/api/telemetry/ai-dev/events" \
  -H "Content-Type: application/json" \
  -d '{
    "ingestKey": "your-team-secret",
    "events": [
      {
        "eventName": "flow_triggered",
        "sessionId": "sess-1",
        "durationMs": 1200,
        "properties": { "flowId": "onboarding" }
      },
      {
        "event_name": "verification_failed",
        "success": 0,
        "properties": { "step": "lint", "reasonCode": "eslint_error" }
      }
    ]
  }'
```

---

## 7. 数据库与部署

- 建表脚本：`dbsql/20260324_ai_dev_telemetry_event.sql`
- 表名：`ai_dev_telemetry_event`
- 生产环境请 **手动/流水线执行** DDL（`synchronize: false`）。

---

## 8. 附录：即席分析 SQL 模板（Adhoc）

使用 `POST /api/admin/query`，Header `X-Adhoc-Query-Key` 与环境变量 `ADHOC_QUERY_SECRET` 一致。仅允许只读 SQL。

**按天事件量：**

```sql
SELECT DATE(created_at) AS d, event_name, COUNT(*) AS cnt
FROM ai_dev_telemetry_event
WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 14 DAY)
GROUP BY d, event_name
ORDER BY d DESC, cnt DESC;
```

**按租户哈希 + 事件（需已传 ingest key）：**

```sql
SELECT tenant_key_hash, event_name, COUNT(*) AS cnt
FROM ai_dev_telemetry_event
WHERE created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)
  AND tenant_key_hash IS NOT NULL
GROUP BY tenant_key_hash, event_name
ORDER BY cnt DESC
LIMIT 100;
```

**耗时 P95（近 7 天、有 duration_ms 的记录）：**

```sql
SELECT event_name,
       ROUND(MAX(duration_ms), 0) AS max_ms,
       ROUND(AVG(duration_ms), 0) AS avg_ms
FROM ai_dev_telemetry_event
WHERE created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)
  AND duration_ms IS NOT NULL
GROUP BY event_name;
```

> 二期可选：按日聚合表 `ai_dev_telemetry_daily_rollup` + 定时任务，减少宽表扫描。
