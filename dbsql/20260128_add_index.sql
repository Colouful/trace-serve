-- 20260130 website_id + duration_id，加联合索引
ALTER TABLE website_event
  ADD INDEX idx_website_event_website_duration (website_id, duration_id);