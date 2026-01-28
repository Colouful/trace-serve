import {
  Entity,
  PrimaryColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
  Index,
} from 'typeorm';
import { Session } from './session.entity';
import { EventData } from './event-data.entity';

@Entity('website_event')
@Index(['createdAt'])
@Index(['sessionId'])
@Index(['visitId'])
@Index(['websiteId'])
@Index(['websiteId', 'createdAt'])
export class WebsiteEvent {
  @PrimaryColumn({ name: 'event_id', type: 'varchar', length: 36 })
  id: string;

  @Column({ name: 'website_id', type: 'varchar', length: 36 })
  websiteId: string;

  @Column({ name: 'session_id', type: 'varchar', length: 36 })
  sessionId: string;

  @Column({ name: 'visit_id', type: 'varchar', length: 36 })
  visitId: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt?: Date;

  @Column({ name: 'url_path', type: 'varchar', length: 500 })
  urlPath: string;

  @Column({ name: 'url_query', type: 'varchar', length: 500, nullable: true })
  urlQuery?: string;

  @Column({ name: 'utm_source', type: 'varchar', length: 255, nullable: true })
  utmSource?: string;

  @Column({ name: 'utm_medium', type: 'varchar', length: 255, nullable: true })
  utmMedium?: string;

  @Column({
    name: 'utm_campaign',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  utmCampaign?: string;

  @Column({ name: 'utm_content', type: 'varchar', length: 255, nullable: true })
  utmContent?: string;

  @Column({ name: 'utm_term', type: 'varchar', length: 255, nullable: true })
  utmTerm?: string;

  @Column({
    name: 'referrer_path',
    type: 'varchar',
    length: 500,
    nullable: true,
  })
  referrerPath?: string;

  @Column({
    name: 'referrer_query',
    type: 'varchar',
    length: 500,
    nullable: true,
  })
  referrerQuery?: string;

  @Column({
    name: 'referrer_domain',
    type: 'varchar',
    length: 500,
    nullable: true,
  })
  referrerDomain?: string;

  @Column({ name: 'page_title', type: 'varchar', length: 500, nullable: true })
  pageTitle?: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  gclid?: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  fbclid?: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  msclkid?: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  ttclid?: string;

  @Column({ name: 'li_fat_id', type: 'varchar', length: 255, nullable: true })
  lifatid?: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  twclid?: string;

  @Column({ name: 'event_type', type: 'int', unsigned: true, default: 1 })
  eventType: number;

  @Column({ name: 'event_name', type: 'varchar', length: 50, nullable: true })
  eventName?: string;

  @Column({ name: 'duration', type: 'varchar', length: 12, nullable: true })
  duration?: string;

  @Column({ name: 'duration_id', type: 'varchar', length: 36, nullable: true })
  durationId?: string;

  @Column({ name: 'pre_duration_id', type: 'varchar', length: 36, nullable: true })
  preDurationId?: string;

  @Column({ name: 'extra_infos', type: 'varchar', length: 500, nullable: true })
  extraInfos?: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  tag?: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  hostname?: string;

  @ManyToOne(() => Session, (session) => session.websiteEvents)
  @JoinColumn({ name: 'session_id' })
  session: Session;

  @OneToMany(() => EventData, (eventData) => eventData.websiteEvent)
  eventData: EventData[];
}
