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

@Entity('revenue')
@Index(['websiteId'])
@Index(['sessionId'])
@Index(['websiteId', 'createdAt'])
@Index(['websiteId', 'sessionId', 'createdAt'])
export class Revenue {
  @PrimaryColumn({ name: 'revenue_id', type: 'varchar', length: 36 })
  id: string;

  @Column({ name: 'website_id', type: 'varchar', length: 36 })
  websiteId: string;

  @Column({ name: 'session_id', type: 'varchar', length: 36 })
  sessionId: string;

  @Column({ name: 'event_id', type: 'varchar', length: 36 })
  eventId: string;

  @Column({ name: 'event_name', type: 'varchar', length: 50 })
  eventName: string;

  @Column({ type: 'varchar', length: 10 })
  currency: string;

  @Column({ type: 'decimal', precision: 19, scale: 4, nullable: true })
  revenue?: number;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt?: Date;

  @ManyToOne(() => Website, (website) => website.revenue)
  @JoinColumn({ name: 'website_id' })
  website: Website;

  @ManyToOne(() => Session, (session) => session.revenue)
  @JoinColumn({ name: 'session_id' })
  session: Session;
}

