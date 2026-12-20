import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';

/**
 * Búsqueda guardada por un cliente. El borrado es lógico: la fila no se elimina,
 * se marca is_deleted y las consultas la ignoran.
 */
@Entity({ name: 'saved_searches' })
export class BusquedaGuardada {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'user_id', type: 'int' })
  userId: number;

  @Column({ name: 'location', type: 'varchar', length: 255 })
  ubicacion: string;

  @Column({ name: 'category_id', type: 'int', nullable: true })
  categoriaId: number | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @Column({ name: 'deleted_at', type: 'timestamp', nullable: true })
  deletedAt: Date | null;

  @Column({ name: 'is_deleted', type: 'boolean', default: false })
  isDeleted: boolean;
}
