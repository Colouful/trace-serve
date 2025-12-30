import {
  Entity,
  PrimaryColumn,
  Column,
  CreateDateColumn,
  OneToMany,
  Index,
} from 'typeorm';
import { WebsiteEvent } from './website-event.entity';
import { SessionData } from './session-data.entity';
import { Revenue } from './revenue.entity';

@Entity('session')
@Index(['createdAt'])
@Index(['websiteId'])
@Index(['websiteId', 'createdAt'])
@Index(['websiteId', 'createdAt', 'browser'])
@Index(['websiteId', 'createdAt', 'os'])
@Index(['websiteId', 'createdAt', 'device'])
@Index(['websiteId', 'createdAt', 'screen'])
@Index(['websiteId', 'createdAt', 'language'])
@Index(['websiteId', 'createdAt', 'country'])
@Index(['websiteId', 'createdAt', 'region'])
@Index(['websiteId', 'createdAt', 'city'])
export class Session {
  @PrimaryColumn({ name: 'session_id', type: 'varchar', length: 36 })
  id: string;

  @Column({ name: 'website_id', type: 'varchar', length: 36 })
  websiteId: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  browser?: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  os?: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  device?: string;

  @Column({ type: 'varchar', length: 11, nullable: true })
  screen?: string;

  @Column({ type: 'varchar', length: 35, nullable: true })
  language?: string;

  @Column({ type: 'char', length: 2, nullable: true })
  country?: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  region?: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  city?: string;

  @Column({ name: 'distinct_id', type: 'varchar', length: 50, nullable: true })
  distinctId?: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt?: Date;

  @OneToMany(() => WebsiteEvent, (websiteEvent) => websiteEvent.session)
  websiteEvents: WebsiteEvent[];

  @OneToMany(() => SessionData, (sessionData) => sessionData.session)
  sessionData: SessionData[];

  @OneToMany(() => Revenue, (revenue) => revenue.session)
  revenue: Revenue[];
}

