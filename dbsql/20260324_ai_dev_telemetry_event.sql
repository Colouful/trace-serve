-- ============================================================================
-- AI 开发可观测 — 事件明细表 ai_dev_telemetry_event
-- ============================================================================
-- 创建时间: 2026-03-24
-- 数据库版本: MySQL 5.7+
-- 字符集: utf8mb4 / utf8mb4_unicode_ci / InnoDB
-- 规范：除主键 id 外列均可 NULL；created_at 可空且 DEFAULT CURRENT_TIMESTAMP（省略列时由库填充）
-- ============================================================================

CREATE TABLE IF NOT EXISTS `ai_dev_telemetry_event` (
  `id` VARCHAR(36) NOT NULL COMMENT '事件主键 UUID',
  `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP COMMENT '服务端接收时间，省略插入列时自动填充',
  `client_ts` BIGINT DEFAULT NULL COMMENT '客户端毫秒时间戳',
  `installation_id` VARCHAR(64) DEFAULT NULL COMMENT '匿名安装实例 ID',
  `session_id` VARCHAR(64) DEFAULT NULL COMMENT '同次使用会话 ID',
  `tenant_key_hash` CHAR(64) DEFAULT NULL COMMENT 'ingest key 的 SHA-256 十六进制，不落明文',
  `event_name` VARCHAR(64) DEFAULT NULL COMMENT '事件名白名单，应用层建议必填',
  `layer` VARCHAR(16) DEFAULT NULL COMMENT 'install / execution / effect',
  `tool_name` VARCHAR(64) DEFAULT NULL COMMENT '工具标识，如 vscode-extension',
  `tool_version` VARCHAR(32) DEFAULT NULL COMMENT '工具版本 semver',
  `duration_ms` INT DEFAULT NULL COMMENT '耗时毫秒',
  `success` TINYINT DEFAULT NULL COMMENT '是否成功：0/1，可空',
  `properties` JSON DEFAULT NULL COMMENT '主结构化元数据 JSON',
  `other_json` JSON DEFAULT NULL COMMENT '扩展 JSON，同 properties 清洗策略',
  `allow_code_sample` TINYINT DEFAULT NULL COMMENT '是否显式同意代码样本相关上报',
  `code_sample_hash` CHAR(64) DEFAULT NULL COMMENT '代码样本哈希，不存正文',
  PRIMARY KEY (`id`),
  KEY `idx_created_at` (`created_at`) COMMENT '按时间窗扫描、清理任务',
  KEY `idx_event_name_created_at` (`event_name`, `created_at`) COMMENT '按事件类型 + 时间统计',
  KEY `idx_tenant_created_at` (`tenant_key_hash`, `created_at`) COMMENT '按租户/团队维度 + 时间',
  KEY `idx_installation_created_at` (`installation_id`, `created_at`) COMMENT '按安装实例 + 时间',
  KEY `idx_layer_created_at` (`layer`, `created_at`) COMMENT '按可观测层级 + 时间',
  KEY `idx_install_session_created` (`installation_id`, `session_id`, `created_at`) COMMENT '同安装下同会话路径/漏斗',
  KEY `idx_tool_version_created` (`tool_name`, `tool_version`, `created_at`) COMMENT '工具版本分布随时间'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='AI 开发可观测事件明细（IDE/插件/CLI）';
