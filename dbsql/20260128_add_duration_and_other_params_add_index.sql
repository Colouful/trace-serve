-- 20260128 添加持续时间(秒)和额外信息-扩展字段
ALTER TABLE website_event
ADD COLUMN duration VARCHAR(12) COMMENT '持续时间(秒)',
ADD COLUMN duration_id VARCHAR(36) COMMENT '当前页面的时间标识ID',
ADD COLUMN pre_duration_id VARCHAR(36) COMMENT '用于更新上一个页面的时间记录上一个页面的 ID',
ADD COLUMN extra_infos VARCHAR(500) COMMENT '额外信息-扩展字段';