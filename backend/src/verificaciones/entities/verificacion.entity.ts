import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity({ name: 'verifications' })
export class Verificacion {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'lawyer_id', type: 'int', nullable: true })
  abogadoId: number | null;

  @Column({ name: 'law_firm_id', type: 'int', nullable: true })
  bufeteId: number | null;

  @Column({ name: 'entity_type', type: 'varchar', length: 20 })
  tipoEntidad: string;

  @Column({ name: 'bar_number', type: 'varchar', length: 50, nullable: true })
  numColegiado: string | null;

  @Column({ name: 'result', type: 'varchar', length: 20 })
  resultado: string;

  @Column({ name: 'source', type: 'varchar', length: 50, nullable: true })
  fuente: string | null;

  @Column({ name: 'checked_by', type: 'int', nullable: true })
  checkedBy: number | null;

  @Column({ name: 'checked_at', type: 'timestamp', default: () => 'NOW()' })
  checkedAt: Date;

  @Column({ name: 'is_deleted', type: 'boolean', default: false })
  isDeleted: boolean;
}
