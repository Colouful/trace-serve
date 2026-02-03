import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  Index,
} from 'typeorm';

export enum EventDictionaryAuditAction {
  CreateEvent = 'create_event',
  UpdateEvent = 'update_event',
  UpdateStatus = 'update_status',
  ArchiveEvent = 'archive_event',
  CreateParam = 'create_param',
}

@Entity('event_dictionary_audit')
@Index(['websiteId'])
@Index(['eventKey'])
@Index(['action'])
@Index(['createdAt'])
export class EventDictionaryAudit {
  @PrimaryGeneratedColumn({ name: 'id', type: 'bigint' })
  id: string;

  @Column({ name: 'website_id', type: 'varchar', length: 36 })
  websiteId: string;

  @Column({ name: 'event_key', type: 'varchar', length: 128, nullable: true })
  eventKey?: string | null;

  @Column({ type: 'varchar', length: 50 })
  action: EventDictionaryAuditAction;

  @Column({ name: 'operator_id', type: 'varchar', length: 36, nullable: true })
  operatorId?: string | null;

  @Column({ type: 'text', nullable: true })
  payload?: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt?: Date;
}
