import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

@Entity('event_dictionary_param')
@Index(['websiteId', 'eventKey'])
@Index(['paramKey'])
@Index(['websiteId', 'eventKey', 'paramKey'], { unique: true })
export class EventDictionaryParam {
  @PrimaryGeneratedColumn({ name: 'id', type: 'bigint' })
  id: string;

  @Column({ name: 'website_id', type: 'varchar', length: 36 })
  websiteId: string;

  @Column({ name: 'event_key', type: 'varchar', length: 128 })
  eventKey: string;

  @Column({ name: 'param_key', type: 'varchar', length: 128 })
  paramKey: string;

  @Column({ name: 'zh_name', type: 'varchar', length: 255 })
  zhName: string;

  @Column({ name: 'en_name', type: 'varchar', length: 255, nullable: true })
  enName?: string | null;

  @Column({ type: 'text', nullable: true })
  description?: string | null;

  @Column({ name: 'param_type', type: 'varchar', length: 64 })
  paramType: string;

  @Column({ type: 'tinyint', width: 1, default: 0 })
  required: boolean;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt?: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
  updatedAt?: Date;
}
