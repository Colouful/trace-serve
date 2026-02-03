-- 20260202 添加埋点字典表
CREATE TABLE `event_dictionary` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `website_id` varchar(36) NOT NULL COMMENT '项目ID',
  `event_key` varchar(128) NOT NULL COMMENT '埋点Key',
  `zh_name` varchar(255) NOT NULL COMMENT '中文名称',
  `en_name` varchar(255) DEFAULT NULL COMMENT '英文名称',
  `description` text COMMENT '事件描述',
  `page_code` varchar(128) DEFAULT NULL COMMENT '页面标识',
  `module_code` varchar(128) DEFAULT NULL COMMENT '模块标识',
  `event_type` enum('click','input','view','event') NOT NULL,
  `priority` enum('P0','P1','P2') DEFAULT 'P1',
  `owner` varchar(128) DEFAULT NULL COMMENT '负责人',
  `version` varchar(32) DEFAULT 'v1',
  `status` enum('draft','active','deprecated','archived') DEFAULT 'active',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_website_event` (`website_id`,`event_key`),
  KEY `idx_website_id` (`website_id`),
  KEY `idx_event_key` (`event_key`),
  KEY `idx_status` (`status`) USING BTREE,
  KEY `idx_event_type` (`event_type`) USING BTREE,
  KEY `idx_website_status` (`website_id`,`status`) USING BTREE,
  KEY `idx_website_type_status` (`website_id`,`event_type`,`status`) USING BTREE,
  KEY `idx_website_updated` (`website_id`,`updated_at`) USING BTREE,
  CONSTRAINT `fk_event_dictionary_website`
    FOREIGN KEY (`website_id`) REFERENCES `website`(`website_id`)
) ENGINE=InnoDB AUTO_INCREMENT=23 DEFAULT CHARSET=utf8;