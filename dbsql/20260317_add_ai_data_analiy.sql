-- ============================================================================
-- AI数据分析 - 查询历史数据库表结构
-- ============================================================================
-- 创建时间: 2026-03-13
-- 数据库版本: MySQL 5.7+
-- 字符集: utf8mb4
-- 排序规则: utf8mb4_unicode_ci
-- 引擎: InnoDB
-- ============================================================================
-- 规范说明：部分 SQL 审核平台禁止 TEXT/BLOB/JSON 列使用 NOT NULL。
-- 以下 question、sql_statement 在库层允许 NULL，业务非空由应用层/DTO 校验保证。
-- ============================================================================

-- ============================================================================
-- 表1: 查询历史主表 (ai_query_history)
-- 用途: 存储用户的AI查询历史记录列表，用于侧边栏快速加载
-- ============================================================================
CREATE TABLE IF NOT EXISTS `ai_query_history` (
  `history_id` VARCHAR(36) NOT NULL COMMENT '历史记录主键，UUID格式',
  `website_id` VARCHAR(36) NOT NULL COMMENT '项目标识，关联website表',
  `user_id` VARCHAR(36) NOT NULL COMMENT '用户标识，关联user表',
  `session_id` VARCHAR(36) DEFAULT NULL COMMENT '会话ID，同一对话内多轮共用一个UUID，用于按会话拉取与分组',
  `title` VARCHAR(255) DEFAULT NULL COMMENT '查询历史标题，如"昨日活跃用户查询"',
  `question` TEXT DEFAULT NULL COMMENT '用户原始问题，用于快速预览（库层可空，写入时业务须保证有值）',
  `sql_preview` TEXT DEFAULT NULL COMMENT 'SQL语句预览（截取前200字符），用于列表展示',
  `result_count` INT DEFAULT 0 COMMENT '查询结果条数',
  `execution_time` INT DEFAULT 0 COMMENT 'SQL执行时间（毫秒）',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '最近操作时间，自动更新',
  `is_deleted` TINYINT(1) NOT NULL DEFAULT 0 COMMENT '软删除标记：0=正常，1=已删除',
  PRIMARY KEY (`history_id`),
  INDEX `idx_website_user_updated` (`website_id`, `user_id`, `updated_at` DESC) COMMENT '按项目和用户快速按时间倒序查询',
  INDEX `idx_website_user_session_created` (`website_id`, `user_id`, `session_id`, `created_at` ASC) COMMENT '按项目+用户+会话+创建时间查询（多轮会话）',
  INDEX `idx_user_created` (`user_id`, `created_at` DESC) COMMENT '按用户查询历史记录',
  INDEX `idx_is_deleted` (`is_deleted`) COMMENT '软删除过滤索引'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='AI查询历史主表，用于侧边栏快速拉取用户的历史查询记录列表';

-- ============================================================================
-- 表2: 查询详细记录表 (ai_query_history_detail)
-- 用途: 存储每次具体查询的详细信息，包括完整SQL、参数、结果等
-- ============================================================================
CREATE TABLE IF NOT EXISTS `ai_query_history_detail` (
  `detail_id` VARCHAR(36) NOT NULL COMMENT '详细记录主键，UUID格式',
  `history_id` VARCHAR(36) NOT NULL COMMENT '关联主表的逻辑外键',
  `query_type` VARCHAR(50) NOT NULL DEFAULT 'ai_sql_query' COMMENT '查询动作类型：ai_sql_query=AI生成SQL查询, manual_sql=手动SQL, event_analysis=事件分析, funnel_analysis=漏斗分析',
  `sql_statement` TEXT DEFAULT NULL COMMENT '完整的SQL查询语句（库层可空，写入时业务须保证有值）',
  `sql_explanation` TEXT DEFAULT NULL COMMENT 'AI生成的SQL说明',
  `parameters` JSON DEFAULT NULL COMMENT '查询条件参数（JSON格式），存储筛选条件、时间范围等',
  `result_summary` JSON DEFAULT NULL COMMENT '查询结果快照摘要（JSON格式），包含前10条数据、总条数、列信息等',
  `ai_insights` TEXT DEFAULT NULL COMMENT 'AI生成的数据洞察分析',
  `error_message` TEXT DEFAULT NULL COMMENT '查询失败时的错误信息',
  `status` VARCHAR(20) NOT NULL DEFAULT 'success' COMMENT '执行状态：success=成功, failed=失败, timeout=超时',
  `execution_time` INT DEFAULT 0 COMMENT 'SQL执行时间（毫秒）',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`detail_id`),
  INDEX `idx_history_created` (`history_id`, `created_at` DESC) COMMENT '按历史记录ID查询详细记录',
  INDEX `idx_query_type` (`query_type`) COMMENT '按查询类型过滤',
  INDEX `idx_status` (`status`) COMMENT '按执行状态过滤'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='AI查询详细记录表，存储每次具体查询的完整信息';

-- ============================================================================
-- 索引说明
-- ============================================================================
-- ai_query_history 表索引：
-- 1. PRIMARY KEY (history_id): 主键索引
-- 2. idx_website_user_updated: 核心查询索引，支持按项目+用户+时间倒序快速查询
-- 3. idx_website_user_session_created: 按会话拉取多轮历史（GET /session/:sessionId）
-- 4. idx_user_created: 支持按用户查询所有历史记录
-- 5. idx_is_deleted: 软删除过滤索引，提升查询性能
--
-- ai_query_history_detail 表索引：
-- 1. PRIMARY KEY (detail_id): 主键索引
-- 2. idx_history_created: 核心查询索引，支持按历史记录ID查询详细记录
-- 3. idx_query_type: 支持按查询类型过滤
-- 4. idx_status: 支持按执行状态过滤

-- ============================================================================
-- 使用示例
-- ============================================================================
-- 1. 查询用户在某个项目下的历史记录列表（侧边栏）
-- SELECT history_id, title, question, sql_preview, result_count, updated_at
-- FROM ai_query_history
-- WHERE website_id = 'xxx' AND user_id = 'yyy' AND is_deleted = 0
-- ORDER BY updated_at DESC
-- LIMIT 50;
--
-- 2. 查询某条历史记录的所有详细记录
-- SELECT detail_id, query_type, sql_statement, sql_explanation, ai_insights,
--        result_summary, status, execution_time, created_at
-- FROM ai_query_history_detail
-- WHERE history_id = 'xxx'
-- ORDER BY created_at DESC;
--
-- 3. 插入新的查询历史（session_id 可选，同一对话内多轮使用相同 session_id）
-- INSERT INTO ai_query_history (history_id, website_id, user_id, session_id, title, question, sql_preview, result_count, execution_time)
-- VALUES (UUID(), 'website_id', 'user_id', 'session_uuid_or_null', '查询标题', '用户问题', 'SELECT ...', 100, 250);
--
-- INSERT INTO ai_query_history_detail (detail_id, history_id, query_type, sql_statement, sql_explanation, ai_insights, result_summary, status, execution_time)
-- VALUES (UUID(), 'history_id', 'ai_sql_query', 'SELECT ...', 'SQL说明', 'AI洞察', '{"total": 100, "preview": [...]}', 'success', 250);

-- ============================================================================
-- 数据清理建议
-- ============================================================================
-- 1. 定期清理超过90天的历史记录（软删除）
-- UPDATE ai_query_history SET is_deleted = 1
-- WHERE created_at < DATE_SUB(NOW(), INTERVAL 90 DAY) AND is_deleted = 0;
--
-- 2. 定期物理删除超过180天的已软删除记录
-- DELETE FROM ai_query_history WHERE is_deleted = 1 AND updated_at < DATE_SUB(NOW(), INTERVAL 180 DAY);
-- DELETE FROM ai_query_history_detail WHERE history_id NOT IN (SELECT history_id FROM ai_query_history);

-- ============================================================================
-- 已有库迁移（插入 session_id 字段与索引）
-- ============================================================================
-- 若表已存在且无 session_id 列，执行以下 SQL 进行升级：
--
-- 为 ai_query_history 表增加 session_id 列（可空，用于多轮会话分组）
-- ALTER TABLE `ai_query_history`
--   ADD COLUMN `session_id` VARCHAR(36) DEFAULT NULL COMMENT '会话ID，同一对话内多轮共用一个UUID，用于按会话拉取与分组' AFTER `user_id`;
--
-- 按会话查询的复合索引（便于 GET /session/:sessionId 按 websiteId + userId + sessionId + 时间 查询）
-- ALTER TABLE `ai_query_history`
--   ADD INDEX `idx_website_user_session_created` (`website_id`, `user_id`, `session_id`, `created_at` ASC) COMMENT '按项目+用户+会话+创建时间查询';
--
-- 若表已按旧脚本建表且 question/sql_statement 为 NOT NULL，需放宽以通过审核或统一规范：
-- ALTER TABLE `ai_query_history` MODIFY COLUMN `question` TEXT DEFAULT NULL COMMENT '用户原始问题，用于快速预览（库层可空，写入时业务须保证有值）';
-- ALTER TABLE `ai_query_history_detail` MODIFY COLUMN `sql_statement` TEXT DEFAULT NULL COMMENT '完整的SQL查询语句（库层可空，写入时业务须保证有值）';
