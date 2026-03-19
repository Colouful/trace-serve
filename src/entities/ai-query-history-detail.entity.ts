import {
  Entity,
  Column,
  PrimaryColumn,
  CreateDateColumn,
  Index,
} from 'typeorm';

@Entity('ai_query_history_detail')
@Index(['historyId'])
export class AiQueryHistoryDetail {
  @PrimaryColumn({ name: 'detail_id', type: 'varchar', length: 36, comment: '详情ID (UUID)' })
  detailId: string;

  @Column({ name: 'history_id', type: 'varchar', length: 36, comment: '历史记录ID' })
  @Index()
  historyId: string;

  @Column({ name: 'query_type', type: 'varchar', length: 50, comment: '查询类型' })
  queryType: string;

  /** 与 DDL 一致：TEXT 列库层可空，创建接口由 DTO 保证非空 */
  @Column({ name: 'sql_statement', type: 'text', nullable: true, comment: 'SQL语句' })
  sqlStatement: string | null;

  @Column({ name: 'sql_explanation', type: 'text', nullable: true, comment: 'SQL说明' })
  sqlExplanation: string;

  @Column({ type: 'json', nullable: true, comment: '查询参数' })
  parameters: any;

  @Column({ name: 'result_summary', type: 'json', nullable: true, comment: '结果摘要' })
  resultSummary: any;

  @Column({ name: 'ai_insights', type: 'text', nullable: true, comment: 'AI洞察' })
  aiInsights: string;

  @Column({ name: 'error_message', type: 'text', nullable: true, comment: '错误信息' })
  errorMessage: string;

  @Column({
    type: 'varchar',
    length: 20,
    default: 'success',
    comment: '执行状态',
  })
  status: string;

  @Column({ name: 'execution_time', type: 'int', default: 0, comment: '执行时间(ms)' })
  executionTime: number;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp', comment: '创建时间' })
  createdAt: Date;
}
