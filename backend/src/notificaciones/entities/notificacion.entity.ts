import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity({ name: 'notifications' })
export class Notificacion {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'type', type: 'varchar', length: 50 })
  tipo: string;

  @Column({ name: 'reference_type', type: 'varchar', length: 50 })
  referenciaTipo: string;

  @Column({ name: 'reference_id', type: 'int' })
  referenciaId: number;

  @Column({ name: 'title', type: 'varchar', length: 200 })
  titulo: string;

  @Column({ name: 'path', type: 'varchar', length: 255 })
  ruta: string;

  @Column({ name: 'icon', type: 'varchar', length: 50, default: 'person_add' })
  icono: string;

  @Column({ name: 'created_at', type: 'timestamp', default: () => 'NOW()' })
  createdAt: Date;

  @Column({ name: 'resolved_at', type: 'timestamp', nullable: true })
  resueltaAt: Date | null;
}
