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
import { WebsiteEvent } from './website-event.entity';

@Entity('event_data')
@Index(['createdAt'])
@Index(['websiteId'])
@Index(['websiteEventId'])
@Index(['websiteId', 'createdAt'])
@Index(['websiteId', 'createdAt', 'dataKey'])
export class EventData {
  @PrimaryColumn({ name: 'event_data_id', type: 'varchar', length: 36 })
  id: string;

  @Column({ name: 'website_id', type: 'varchar', length: 36 })
  websiteId: string;

  @Column({ name: 'website_event_id', type: 'varchar', length: 36 })
  websiteEventId: string;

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

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt?: Date;

  @ManyToOne(() => Website, (website) => website.eventData)
  @JoinColumn({ name: 'website_id' })
  website: Website;

  @ManyToOne(() => WebsiteEvent, (websiteEvent) => websiteEvent.eventData)
  @JoinColumn({ name: 'website_event_id' })
  websiteEvent: WebsiteEvent;
}
