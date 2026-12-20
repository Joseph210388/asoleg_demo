import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity({ name: 'clients' })
export class Cliente {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'user_id', type: 'int', unique: true })
  userId: number;

  @Column({ name: 'first_name', type: 'varchar', length: 100 })
  nombre: string;

  @Column({ name: 'last_name', type: 'varchar', length: 150 })
  apellidos: string;

  @Column({ name: 'photo_url', type: 'varchar', length: 500, nullable: true })
  fotoUrl: string | null;

  @Column({ name: 'phone', type: 'varchar', length: 20, nullable: true })
  telefono: string | null;

  @Column({ name: 'province', type: 'varchar', length: 100, nullable: true })
  provincia: string | null;

  @Column({
    name: 'autonomous_community',
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  comunidadAutonoma: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @DeleteDateColumn({ name: 'deleted_at', type: 'timestamp', nullable: true })
  deletedAt: Date | null;

  @Column({ name: 'is_deleted', type: 'boolean', default: false })
  isDeleted: boolean;
}
