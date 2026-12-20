import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity({ name: 'lawyers' })
export class Abogado {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'user_id', type: 'int', unique: true })
  userId: number;

  @Column({ name: 'full_name', type: 'varchar', length: 255 })
  nombreCompleto: string;

  @Column({ name: 'first_name', type: 'varchar', length: 100, nullable: true })
  nombre: string | null;

  @Column({ name: 'last_name', type: 'varchar', length: 150, nullable: true })
  apellidos: string | null;

  @Column({
    name: 'bar_association',
    type: 'varchar',
    length: 80,
    nullable: true,
  })
  colegio: string | null;

  /** Cifrado. No se carga salvo que se pida, para que no salga en ningún listado. */
  @Column({
    name: 'national_id',
    type: 'varchar',
    length: 200,
    nullable: true,
    select: false,
  })
  dniCifrado: string | null;

  @Column({ name: 'photo_url', type: 'varchar', length: 500, nullable: true })
  fotoUrl: string | null;

  @Column({ name: 'bar_number', type: 'varchar', length: 50, nullable: true })
  numColegiado: string | null;

  @Column({ name: 'city', type: 'varchar', length: 100, nullable: true })
  ciudad: string | null;

  @Column({ name: 'province', type: 'varchar', length: 100, nullable: true })
  provincia: string | null;

  @Column({ name: 'verified', type: 'boolean', default: false })
  verificado: boolean;

  @Column({ name: 'verified_at', type: 'timestamp', nullable: true })
  verificadoAt: Date | null;

  @Column({ name: 'deleted_at', type: 'timestamp', nullable: true })
  deletedAt: Date | null;

  @Column({ name: 'is_deleted', type: 'boolean', default: false })
  isDeleted: boolean;
}
