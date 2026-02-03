import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

export enum EventDictionaryType {
  Click = 'click',
  Input = 'input',
  View = 'view',
  Event = 'event',
}

export enum EventDictionaryPriority {
  P0 = 'P0',
  P1 = 'P1',
  P2 = 'P2',
}

export enum EventDictionaryStatus {
  Draft = 'draft',
  Active = 'active',
  Deprecated = 'deprecated',
  Archived = 'archived',
}

@Entity('event_dictionary')
@Index(['websiteId'])
@Index(['eventKey'])
@Index(['status'])
@Index(['eventType'])
@Index(['websiteId', 'status'])
@Index(['websiteId', 'eventType', 'status'])
@Index(['websiteId', 'updatedAt'])
@Index(['websiteId', 'eventKey'], { unique: true })
export class EventDictionary {
  @PrimaryGeneratedColumn({ name: 'id', type: 'bigint' })
  id: string;

  @Column({ name: 'website_id', type: 'varchar', length: 36 })
  websiteId: string;

  @Column({ name: 'event_key', type: 'varchar', length: 128 })
  eventKey: string;

  @Column({ name: 'zh_name', type: 'varchar', length: 255 })
  zhName: string;

  @Column({ name: 'en_name', type: 'varchar', length: 255, nullable: true })
  enName?: string | null;

  @Column({ type: 'text', nullable: true })
  description?: string | null;

  @Column({ name: 'page_code', type: 'varchar', length: 128, nullable: true })
  pageCode?: string | null;

  @Column({ name: 'module_code', type: 'varchar', length: 128, nullable: true })
  moduleCode?: string | null;

  @Column({
    name: 'event_type',
    type: 'enum',
    enum: EventDictionaryType,
  })
  eventType: EventDictionaryType;

  @Column({
    type: 'enum',
    enum: EventDictionaryPriority,
    default: EventDictionaryPriority.P1,
  })
  priority: EventDictionaryPriority;

  @Column({ type: 'varchar', length: 128, nullable: true })
  owner?: string | null;

  @Column({
    type: 'varchar',
    length: 32,
    default: 'v1',
  })
  version: string;

  @Column({
    type: 'enum',
    enum: EventDictionaryStatus,
    default: EventDictionaryStatus.Draft,
  })
  status: EventDictionaryStatus;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt?: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
  updatedAt?: Date;
}
