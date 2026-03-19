import {
  Entity,
  Column,
  PrimaryColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

@Entity('ai_query_history')
@Index(['websiteId', 'userId', 'createdAt'])
export class AiQueryHistory {
  @PrimaryColumn({ name: 'history_id', type: 'varchar', length: 36, comment: '历史记录ID (UUID)' })
  historyId: string;

  @Column({ name: 'website_id', type: 'varchar', length: 36, comment: '网站ID' })
  @Index()
  websiteId: string;

  @Column({ name: 'user_id', type: 'varchar', length: 36, comment: '用户ID' })
  @Index()
  userId: string;

  @Column({ name: 'session_id', type: 'varchar', length: 36, nullable: true, comment: '会话ID，同一对话内多轮共用一个UUID' })
  @Index()
  sessionId: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true, comment: '查询标题' })
  title: string;

  /** 与 DDL 一致：TEXT 列库层可空，创建接口由 DTO 保证非空 */
  @Column({ type: 'text', nullable: true, comment: '用户问题' })
  question: string | null;

  @Column({ name: 'sql_preview', type: 'text', nullable: true, comment: 'SQL预览' })
  sqlPreview: string;

  @Column({ name: 'result_count', type: 'int', default: 0, comment: '结果数量' })
  resultCount: number;

  @Column({ name: 'execution_time', type: 'int', default: 0, comment: '执行时间(ms)' })
  executionTime: number;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp', comment: '创建时间' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp', comment: '更新时间' })
  updatedAt: Date;

  @Column({ name: 'is_deleted', type: 'tinyint', default: 0, comment: '是否删除 (0:否, 1:是)' })
  isDeleted: number;
}
