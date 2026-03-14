# Trace-Pilot 项目宪法 (CLAUDE.md)

> 本项目采用 **P12 架构师集群** 工作模式，通过 sub-agents 分工协作完成软件开发全生命周期。

---

## 🏗️ Sub-Agents 架构

本项目配置了 8 个专业化 sub-agents，每个 agent 有明确的职责边界：

| Agent | 职责 | 触发关键词 |
|-------|------|-----------|
| **P12-PM** | 项目经理 - 统筹管理、任务分配 | "项目计划"、"任务分解"、"进度" |
| **P12-PDM** | 产品经理 - 需求文档、用户故事 | "需求"、"PRD"、"用户故事" |
| **P12-Tech-Leader** | 技术负责人 - 架构设计、技术选型 | "架构"、"技术方案"、"选型" |
| **P12-SQLer** | 数据库专家 - 表设计、SQL 优化 | "数据库"、"表结构"、"SQL" |
| **P12-Back-End** | 后端开发 - API、业务逻辑 | "API"、"后端"、"接口" |
| **P12-Front-End** | 前端开发 - UI 实现、交互 | "前端"、"组件"、"界面" |
| **P12-UI** | UI 设计师 - 视觉规范、设计稿 | "UI"、"设计"、"视觉" |
| **P12-QA** | 质量保障 - 测试、验收 | "测试"、"Bug"、"验收" |

---

## 📋 工作流程

### 标准开发流程
```
1. P12-PM 接收任务 → 分解为子任务
2. P12-PDM 编写 PRD → 定义需求
3. P12-Tech-Leader 设计技术方案 → 选型与架构
4. P12-SQLer 设计数据库 → 表结构与迁移
5. P12-Back-End 实现 API → 业务逻辑
6. P12-Front-End 实现 UI → 界面交互
7. P12-QA 测试验收 → 质量报告
8. P12-PM 汇总交付 → 项目闭环
```

---

## 🎯 项目特定规范

### 技术栈
- **前端**: Vue 3 + Vite + Element Plus
- **后端**: NestJS + Node.js
- **数据库**: MySQL
- **缓存**: Redis

### 代码规范
- 缩进：2 空格
- 引号：单引号
- 分号：必须
- 提交信息：Conventional Commits

### Git 工作流
- 主分支：`main`（保护分支）
- 开发分支：`dev`
- 功能分支：`feature/xxx`
- 禁止直接 push 到 main

---

## 🤖 Sub-Agent 调用方式

### 方式一：自动委托
当 prompt 包含触发关键词时，Claude 会自动调用对应 sub-agent：
```
"请设计数据库表结构" → P12-SQLer
"写一个用户登录 API" → P12-Back-End
```

### 方式二：明确指定
```
/use-agent P12-PM 请制定本周开发计划
/use-agent P12-QA 请编写测试用例
```

### 方式三：并行委托
复杂任务可同时委托多个 agent：
```
请 P12-Front-End 和 P12-Back-End 共同设计用户模块的 API 和界面
```

---

## 📁 Sub-Agents 位置

- **全局 Agents**: `~/.claude/agents/`（所有项目可用）
- **项目 Agents**: `./.claude/agents/`（仅当前项目）
- **标准 Agents 库**: `/Users/lizhenwei/workspace/vueworkspace/bairong/br-ai-standards/agent/ai-dev-team-agents/`（团队标准）

当前项目使用的 agents 位于：
```
/Users/lizhenwei/workspace/vueworkspace/bairong/br-ai-standards/agent/ai-dev-team-agents/
```

---

## 🔄 协作原则

1. **单一职责**: 每个 agent 只关注自己的专业领域
2. **明确边界**: 不越权处理其他 agent 的职责
3. **主动协调**: 发现依赖时主动联系相关 agent
4. **文档优先**: 所有决策和输出必须文档化
5. **质量第一**: 不接受"差不多"，追求 P12 标准

---

## 📊 记忆与上下文

- 每个 sub-agent 有独立的记忆空间
- 主会话负责协调和汇总
- 重要决策自动写入项目文档
- 使用 `/compact` 定期清理上下文

---

*最后更新：2026-03-13*
*维护者：P12 核心架构师集群*
