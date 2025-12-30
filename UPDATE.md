## dba更新日志

#### 2025-05-17
```
error_list 表 新增表字段


ALTER TABLE web_watch.error_list 
ADD COLUMN last_occur_time TIMESTAMP NULL COMMENT '最后发生时间',
ADD COLUMN occur_count INT NOT NULL DEFAULT 1 COMMENT '发生次数',
ADD COLUMN stack TEXT NULL COMMENT '堆栈信息';
```


#### 2025-05-19
```
user 表 字段类型变更
avatar 由varchar(255) 改成 LONGTEXT

ALTER TABLE web_watch.`user` MODIFY COLUMN avatar LONGTEXT CHARACTER SET utf8 COLLATE utf8_general_ci NOT NULL;

```


#### 2025-05-27
```
tracking_custom_events 表 新增user_id字段
ALTER TABLE web_watch.tracking_custom_events ADD user_id varchar(100) NULL;

tracking_events 表 新增user_id字段
ALTER TABLE web_watch.tracking_events ADD user_id varchar(100) NULL;

tracking_devices 表 新增user_id字段
ALTER TABLE web_watch.tracking_devices ADD user_id varchar(100) NULL;
```

#### 2025-05-29
```
tracking_events 表 新增distinct_id字段
ALTER TABLE web_watch.tracking_events ADD distinct_id varchar(255) NULL;
```