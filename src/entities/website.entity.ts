import {
  Entity,
  PrimaryColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
  Index,
} from 'typeorm';
import { User } from './user.entity';
import { Team } from './team.entity';
import { EventData } from './event-data.entity';
import { Report } from './report.entity';
import { Revenue } from './revenue.entity';
import { Segment } from './segment.entity';
import { SessionData } from './session-data.entity';

@Entity('website')
@Index(['userId'])
@Index(['teamId'])
@Index(['createdAt'])
@Index(['shareId'])
@Index(['createdBy'])
export class Website {
  @PrimaryColumn({ name: 'website_id', type: 'varchar', length: 36 })
  id: string;

  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  domain?: string;

  @Column({
    name: 'share_id',
    type: 'varchar',
    length: 50,
    unique: true,
    nullable: true,
  })
  shareId?: string;

  @Column({ name: 'reset_at', type: 'timestamp', nullable: true })
  resetAt?: Date;

  @Column({ name: 'user_id', type: 'varchar', length: 36, nullable: true })
  userId?: string;

  @Column({ name: 'team_id', type: 'varchar', length: 36, nullable: true })
  teamId?: string;

  @Column({ name: 'created_by', type: 'varchar', length: 36, nullable: true })
  createdBy?: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt?: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
  updatedAt?: Date;

  @DeleteDateColumn({ name: 'deleted_at', type: 'timestamp', nullable: true })
  deletedAt?: Date;

  @ManyToOne(() => User, (user) => user.websites)
  @JoinColumn({ name: 'user_id' })
  user?: User;

  @ManyToOne(() => User, (user) => user.createdBy)
  @JoinColumn({ name: 'created_by' })
  createUser?: User;

  @ManyToOne(() => Team, (team) => team.websites)
  @JoinColumn({ name: 'team_id' })
  team?: Team;

  @OneToMany(() => EventData, (eventData) => eventData.website)
  eventData: EventData[];

  @OneToMany(() => Report, (report) => report.website)
  reports: Report[];

  @OneToMany(() => Revenue, (revenue) => revenue.website)
  revenue: Revenue[];

  @OneToMany(() => Segment, (segment) => segment.website)
  segments: Segment[];

  @OneToMany(() => SessionData, (sessionData) => sessionData.website)
  sessionData: SessionData[];
}
