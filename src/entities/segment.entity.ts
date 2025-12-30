import {
  Entity,
  PrimaryColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { Website } from './website.entity';

@Entity('segment')
@Index(['websiteId'])
export class Segment {
  @PrimaryColumn({ name: 'segment_id', type: 'varchar', length: 36 })
  id: string;

  @Column({ name: 'website_id', type: 'varchar', length: 36 })
  websiteId: string;

  @Column({ type: 'varchar', length: 50 })
  type: string;

  @Column({ type: 'varchar', length: 200 })
  name: string;

  @Column({ type: 'json' })
  parameters: any;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt?: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
  updatedAt?: Date;

  @ManyToOne(() => Website, (website) => website.segments)
  @JoinColumn({ name: 'website_id' })
  website: Website;
}

