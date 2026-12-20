import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity({ name: 'professional_applications' })
export class SolicitudProfesional {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'first_name', type: 'varchar', length: 100 })
  nombre: string;

  @Column({ name: 'last_name', type: 'varchar', length: 150 })
  apellidos: string;

  @Column({ type: 'varchar', length: 255 })
  email: string;

  @Column({ name: 'bar_number', type: 'varchar', length: 50 })
  numColegiado: string;

  @Column({
    name: 'bar_association',
    type: 'varchar',
    length: 80,
    nullable: true,
  })
  colegio: string | null;

  /** DNI o NIE cifrado; se borra al denegar y al activar la cuenta. */
  @Column({ name: 'national_id', type: 'varchar', length: 200, nullable: true })
  dniCifrado: string | null;

  @Column({ name: 'identity_confirmed_at', type: 'timestamp', nullable: true })
  identidadConfirmadaAt: Date | null;

  @Column({ name: 'category_id', type: 'int', nullable: true })
  categoriaId: number | null;

  @Column({ name: 'practice', type: 'text', nullable: true })
  practica: string | null;

  @Column({ name: 'province', type: 'varchar', length: 100 })
  provincia: string;

  @Column({ name: 'city', type: 'varchar', length: 100 })
  ciudad: string;

  @Column({ name: 'status', type: 'varchar', length: 20, default: 'pendiente' })
  estado: string;

  @Column({
    name: 'activation_token',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  activationToken: string | null;

  @Column({ name: 'activation_expires_at', type: 'timestamp', nullable: true })
  activationExpiresAt: Date | null;

  @Column({ name: 'activated_at', type: 'timestamp', nullable: true })
  activatedAt: Date | null;

  @Column({ name: 'reviewed_by', type: 'int', nullable: true })
  reviewedBy: number | null;

  @Column({ name: 'reviewed_at', type: 'timestamp', nullable: true })
  reviewedAt: Date | null;

  @Column({ name: 'deny_reason', type: 'text', nullable: true })
  denyReason: string | null;

  @Column({ name: 'created_at', type: 'timestamp', default: () => 'NOW()' })
  createdAt: Date;

  @Column({ name: 'is_deleted', type: 'boolean', default: false })
  isDeleted: boolean;
}
