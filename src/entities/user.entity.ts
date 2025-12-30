import {
  Entity,
  PrimaryColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  OneToMany,
} from 'typeorm';
import { Website } from './website.entity';
import { Link } from './link.entity';
import { Pixel } from './pixel.entity';
import { TeamUser } from './team-user.entity';
import { Report } from './report.entity';

@Entity('user')
export class User {
  @PrimaryColumn({ name: 'user_id', type: 'varchar', length: 36 })
  id: string;

  @Column({ type: 'varchar', length: 255, unique: true })
  username: string;

  @Column({ type: 'varchar', length: 60 })
  password: string;

  @Column({ type: 'varchar', length: 50 })
  role: string;

  @Column({ name: 'logo_url', type: 'varchar', length: 2183, nullable: true })
  logoUrl?: string;

  @Column({
    name: 'display_name',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  displayName?: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt?: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
  updatedAt?: Date;

  @DeleteDateColumn({ name: 'deleted_at', type: 'timestamp', nullable: true })
  deletedAt?: Date;

  @OneToMany(() => Website, (website) => website.user)
  websites: Website[];

  @OneToMany(() => Website, (website) => website.createUser)
  createdBy: Website[];

  @OneToMany(() => Link, (link) => link.user)
  links: Link[];

  @OneToMany(() => Pixel, (pixel) => pixel.user)
  pixels: Pixel[];

  @OneToMany(() => TeamUser, (teamUser) => teamUser.user)
  teams: TeamUser[];

  @OneToMany(() => Report, (report) => report.user)
  reports: Report[];
}
