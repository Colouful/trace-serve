import {
  Entity,
  PrimaryColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { User } from './user.entity';
import { Team } from './team.entity';

@Entity('link')
@Index(['slug'])
@Index(['userId'])
@Index(['teamId'])
@Index(['createdAt'])
export class Link {
  @PrimaryColumn({ name: 'link_id', type: 'varchar', length: 36 })
  id: string;

  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Column({ type: 'varchar', length: 500 })
  url: string;

  @Column({ type: 'varchar', length: 100, unique: true })
  slug: string;

  @Column({ name: 'user_id', type: 'varchar', length: 36, nullable: true })
  userId?: string;

  @Column({ name: 'team_id', type: 'varchar', length: 36, nullable: true })
  teamId?: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt?: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
  updatedAt?: Date;

  @DeleteDateColumn({ name: 'deleted_at', type: 'timestamp', nullable: true })
  deletedAt?: Date;

  @ManyToOne(() => User, (user) => user.links)
  @JoinColumn({ name: 'user_id' })
  user?: User;

  @ManyToOne(() => Team, (team) => team.links)
  @JoinColumn({ name: 'team_id' })
  team?: Team;
}

