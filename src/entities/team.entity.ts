import {
  Entity,
  PrimaryColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  OneToMany,
  Index,
} from 'typeorm';
import { Website } from './website.entity';
import { TeamUser } from './team-user.entity';
import { Link } from './link.entity';
import { Pixel } from './pixel.entity';

@Entity('team')
@Index(['accessCode'])
export class Team {
  @PrimaryColumn({ name: 'team_id', type: 'varchar', length: 36 })
  id: string;

  @Column({ type: 'varchar', length: 50 })
  name: string;

  @Column({
    name: 'access_code',
    type: 'varchar',
    length: 50,
    unique: true,
    nullable: true,
  })
  accessCode?: string;

  @Column({ name: 'logo_url', type: 'varchar', length: 2183, nullable: true })
  logoUrl?: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt?: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
  updatedAt?: Date;

  @DeleteDateColumn({ name: 'deleted_at', type: 'timestamp', nullable: true })
  deletedAt?: Date;

  @OneToMany(() => Website, (website) => website.team)
  websites: Website[];

  @OneToMany(() => TeamUser, (teamUser) => teamUser.team)
  members: TeamUser[];

  @OneToMany(() => Link, (link) => link.team)
  links: Link[];

  @OneToMany(() => Pixel, (pixel) => pixel.team)
  pixels: Pixel[];
}
