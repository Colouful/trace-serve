# AI 文本生成：无回显 + 接口慢 解决方案

## 问题概述

| 现象 | 可能原因 |
|------|----------|
| 接口已返回 200 且 `data.choices[0].message.content` 有内容，但页面一直显示「AI正在思考...」、无回显 | 前端用「闭包里的旧 `currentAssistantMessageId`」更新消息，导致更新错对象或未更新 |
| 接口耗时约 60 秒 | 本地代理被 Node 使用，请求经代理到阿里云，导致延迟 |

---

## 一、无回显问题（前端）

### 根因

- 在 `AIAnalysisPage.tsx` 的 `handleSubmit` 中：
  1. 先 `setCurrentAssistantMessageId(assistantMessageId)`（React 状态异步更新）
  2. 立刻 `await executeAIQuery(question, messages)`（长时间异步）
- `useAIQuery` 的 `onSuccess` 在**创建时**就闭包了当时的 `currentAssistantMessageId`（多为初始值 `""`）。
- 请求在数十秒后完成时，`onSuccess` 里拿到的仍是**旧 id**，于是执行的是 `updateMessage("", { content: insights, ... })`，要么找不到对应消息，要么更新错消息，导致**占位的那条 assistant 消息从未被更新**，界面一直处于「AI正在思考...」。

### 方案（前端）

- **不再依赖 onSuccess 闭包里的 `currentAssistantMessageId` 来更新消息。**
- 在 `handleSubmit` 中，用**当次请求对应的 `assistantMessageId`**（本地变量）在 `await executeAIQuery` 之后直接更新消息：
  - 使用 `executeAIQuery` 的**返回值** `{ aiResponse, queryResult, insights }`。
  - 调用 `updateMessage(assistantMessageId, { content: result.insights, metadata: { sql, sqlExplanation, queryResult }, type: 'result' })`，并 `setLoading(false)`。
- 可选：保留 `onSuccess` 仅做 `setLoading(false)` 等副作用，或从 `onSuccess` 中移除「更新消息」逻辑，避免重复/错 id 更新。

**涉及文件：**

- `trace-pilot-front/src/app/(main)/websites/[websiteId]/ai-analysis/AIAnalysisPage.tsx`

---

## 二、接口慢问题（后端 + 本地环境）

### 根因

- Node 会读取系统/环境变量中的 `HTTP_PROXY` / `HTTPS_PROXY`。若本地开了代理，请求会经代理到 `dashscope.aliyuncs.com`，代理路由不佳或不稳定时会出现数十秒延迟。
- 当前 `AiDashscopeService` 创建 OpenAI 客户端时**未**配置 `httpAgent` / `httpsAgent`，因此会走系统代理。

### 方案（后端）

1. **强制直连、跳过代理**  
   在创建 OpenAI 客户端时传入自定义 Agent，使请求不经过代理：
   - 使用 Node 内置 `http` / `https` 创建 `http.Agent` 和 `https.Agent`（可开启 `keepAlive`）。
   - 将这两个 agent 作为 `openai` 的 `httpAgent` / `httpsAgent` 传入（不设置时，Node 会走系统代理）。
2. **超时与重试**  
   - 设置合理 `timeout`（例如 30s 非流式、60s 流式），避免无限等待。  
   - 设置 `maxRetries`（如 2），失败时自动重试。
3. **可观测性**  
   - 在 `forwardGeneration` / `forwardGenerationStream` 中打日志：请求开始/结束、耗时、token 数；耗时超过阈值（如 10s）时打 warning，便于后续排查。

可选（按需）：

- 使用单例 client 复用连接（若当前是每次请求 new client，可改为模块级或服务内单例，同时注意 apiKey 若来自请求体则需保留「按请求创建」或注入方式）。
- 从环境变量读取 `DASHSCOPE_BASE_URL`，便于多环境切换。

**涉及文件：**

- `trace-pilot-serve/src/modules/ai/ai-dashscope.service.ts`

---

## 三、修改清单（实施顺序）

| 序号 | 项目 | 仓库 | 文件 | 说明 |
|------|------|------|------|------|
| 1 | 无回显修复 | trace-pilot-front | `AIAnalysisPage.tsx` | handleSubmit 内用返回值 + 本地 assistantMessageId 更新消息，不依赖 onSuccess 闭包中的 currentAssistantMessageId |
| 2 | 代理 + 超时 + 日志 | trace-pilot-serve | `ai-dashscope.service.ts` | 增加 httpAgent/httpsAgent（直连）、timeout、maxRetries、耗时与 token 日志 |

---

## 四、预期效果

- **无回显**：接口返回后，当前对话的 AI 消息会正确显示「数据洞察」内容，不再卡在「AI正在思考...」。
- **接口耗时**：在直连阿里云、网络正常的情况下，目标为 2–10 秒内返回（具体取决于模型与 token 数）；若仍走代理，可先按《解决方案 2》临时关闭代理验证。

---

## 五、你方确认后执行

请确认是否按上述方案修改代码；确认后将从「一、无回显」和「二、接口慢」两项依次改起。
