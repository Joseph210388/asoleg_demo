import { Column, Entity, PrimaryColumn } from 'typeorm';

/**
 * Ajustes de sistema (SMTP, etc.). Identificadores en inglés.
 * Valores sensibles (smtp_pass) se cifran en la capa de servicio.
 */
@Entity({ name: 'system_settings' })
export class SystemSetting {
  @PrimaryColumn({ name: 'key', type: 'varchar', length: 100 })
  key: string;

  @Column({ type: 'text', default: '' })
  value: string;

  @Column({ type: 'text', default: '' })
  description: string;

  @Column({ name: 'updated_at', type: 'timestamp', default: () => 'NOW()' })
  updatedAt: Date;
}
