import { Entity, Column, PrimaryColumn, CreateDateColumn } from 'typeorm';

@Entity('ai_dev_telemetry_event')
export class AiDevTelemetryEvent {
  @PrimaryColumn({ name: 'id', type: 'varchar', length: 36 })
  id: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp', nullable: true })
  createdAt: Date;

  @Column({ name: 'client_ts', type: 'bigint', nullable: true })
  clientTs: string | null;

  @Column({ name: 'installation_id', type: 'varchar', length: 64, nullable: true })
  installationId: string | null;

  @Column({ name: 'session_id', type: 'varchar', length: 64, nullable: true })
  sessionId: string | null;

  @Column({ name: 'tenant_key_hash', type: 'char', length: 64, nullable: true })
  tenantKeyHash: string | null;

  @Column({ name: 'event_name', type: 'varchar', length: 64, nullable: true })
  eventName: string | null;

  @Column({ name: 'layer', type: 'varchar', length: 16, nullable: true })
  layer: string | null;

  @Column({ name: 'tool_name', type: 'varchar', length: 64, nullable: true })
  toolName: string | null;

  @Column({ name: 'tool_version', type: 'varchar', length: 32, nullable: true })
  toolVersion: string | null;

  @Column({ name: 'duration_ms', type: 'int', nullable: true })
  durationMs: number | null;

  @Column({ name: 'success', type: 'tinyint', nullable: true })
  success: number | null;

  @Column({ name: 'properties', type: 'json', nullable: true })
  properties: Record<string, unknown> | null;

  @Column({ name: 'other_json', type: 'json', nullable: true })
  otherJson: Record<string, unknown> | null;

  @Column({ name: 'allow_code_sample', type: 'tinyint', nullable: true })
  allowCodeSample: number | null;

  @Column({ name: 'code_sample_hash', type: 'char', length: 64, nullable: true })
  codeSampleHash: string | null;
}
