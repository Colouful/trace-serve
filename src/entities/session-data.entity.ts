import {
  Entity,
  PrimaryColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { Website } from './website.entity';
import { Session } from './session.entity';

@Entity('session_data')
@Index(['createdAt'])
@Index(['websiteId'])
@Index(['sessionId'])
@Index(['sessionId', 'createdAt'])
@Index(['websiteId', 'createdAt', 'dataKey'])
export class SessionData {
  @PrimaryColumn({ name: 'session_data_id', type: 'varchar', length: 36 })
  id: string;

  @Column({ name: 'website_id', type: 'varchar', length: 36 })
  websiteId: string;

  @Column({ name: 'session_id', type: 'varchar', length: 36 })
  sessionId: string;

  @Column({ name: 'data_key', type: 'varchar', length: 500 })
  dataKey: string;

  @Column({
    name: 'string_value',
    type: 'varchar',
    length: 2000,
    nullable: true,
  })
  stringValue?: string;

  @Column({
    name: 'number_value',
    type: 'decimal',
    precision: 19,
    scale: 4,
    nullable: true,
  })
  numberValue?: number;

  @Column({ name: 'date_value', type: 'timestamp', nullable: true })
  dateValue?: Date;

  @Column({ name: 'data_type', type: 'int', unsigned: true })
  dataType: number;

  @Column({ name: 'distinct_id', type: 'varchar', length: 50, nullable: true })
  distinctId?: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt?: Date;

  @ManyToOne(() => Website, (website) => website.sessionData)
  @JoinColumn({ name: 'website_id' })
  website: Website;

  @ManyToOne(() => Session, (session) => session.sessionData)
  @JoinColumn({ name: 'session_id' })
  session: Session;
}
