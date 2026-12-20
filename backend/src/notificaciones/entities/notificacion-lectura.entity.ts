import { Column, Entity, PrimaryColumn } from 'typeorm';

@Entity({ name: 'notification_reads' })
export class NotificacionLectura {
  @PrimaryColumn({ name: 'notification_id', type: 'int' })
  notificacionId: number;

  @PrimaryColumn({ name: 'user_id', type: 'int' })
  usuarioId: number;

  @Column({ name: 'read_at', type: 'timestamp', default: () => 'NOW()' })
  leidaAt: Date;
}
