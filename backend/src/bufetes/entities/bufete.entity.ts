import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity({ name: 'law_firms' })
export class Bufete {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'organization_id', type: 'int' })
  organizacionId: number;

  @Column({ name: 'name', type: 'varchar', length: 255 })
  nombre: string;

  /** Lo asigna la base de datos; va al final de la dirección de la ficha pública. */
  @Column({
    name: 'public_code',
    type: 'varchar',
    length: 8,
    insert: false,
    update: false,
  })
  codigoPublico: string;

  @Column({ name: 'type', type: 'varchar', length: 20 })
  tipo: string;

  @Column({
    name: 'modality',
    type: 'varchar',
    length: 20,
    default: 'presencial',
  })
  modalidad: string;

  @Column({ name: 'description', type: 'text', nullable: true })
  descripcion: string | null;

  @Column({ name: 'logo_url', type: 'varchar', length: 500, nullable: true })
  logoUrl: string | null;

  @Column({ name: 'city', type: 'varchar', length: 100, nullable: true })
  ciudad: string | null;

  @Column({ name: 'province', type: 'varchar', length: 100, nullable: true })
  provincia: string | null;

  @Column({ name: 'address', type: 'varchar', length: 255, nullable: true })
  direccion: string | null;

  @Column({ name: 'street', type: 'varchar', length: 150, nullable: true })
  street: string | null;

  @Column({
    name: 'street_number',
    type: 'varchar',
    length: 20,
    nullable: true,
  })
  streetNumber: string | null;

  @Column({ name: 'floor_door', type: 'varchar', length: 50, nullable: true })
  floorDoor: string | null;

  @Column({ name: 'postal_code', type: 'varchar', length: 10, nullable: true })
  postalCode: string | null;

  @Column({ name: 'latitude', type: 'float', nullable: true })
  latitud: number | null;

  @Column({ name: 'longitude', type: 'float', nullable: true })
  longitud: number | null;

  @Column({ name: 'phone', type: 'varchar', length: 20, nullable: true })
  telefono: string | null;

  @Column({
    name: 'contact_email',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  emailContacto: string | null;

  @Column({ name: 'web_url', type: 'varchar', length: 255, nullable: true })
  webUrl: string | null;

  @Column({ name: 'verified', type: 'boolean', default: false })
  verificado: boolean;

  @Column({ name: 'verified_at', type: 'timestamp', nullable: true })
  verificadoAt: Date | null;

  /** Bloqueado por el límite del plan: no se muestra en la web pública. */
  @Column({ name: 'locked_at', type: 'timestamp', nullable: true })
  lockedAt: Date | null;

  /** Apagado por su titular: tampoco se muestra en la web pública. */
  @Column({ name: 'deactivated_at', type: 'timestamp', nullable: true })
  deactivatedAt: Date | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @DeleteDateColumn({ name: 'deleted_at', type: 'timestamp', nullable: true })
  deletedAt: Date | null;

  @Column({ name: 'is_deleted', type: 'boolean', default: false })
  isDeleted: boolean;
}
