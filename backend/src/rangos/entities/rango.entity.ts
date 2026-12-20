import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity({ name: 'ranks' })
export class Rango {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'name', type: 'varchar', length: 50 })
  nombre: string;

  @Column({ name: 'authority_level', type: 'int' })
  nivelAutoridad: number;

  @Column({ name: 'is_deleted', type: 'boolean', default: false })
  isDeleted: boolean;
}
