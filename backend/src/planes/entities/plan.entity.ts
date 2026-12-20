import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity({ name: 'plans' })
export class Plan {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'name', type: 'varchar', length: 50 })
  nombre: string;

  @Column({
    name: 'monthly_price',
    type: 'decimal',
    precision: 8,
    scale: 2,
  })
  precioMensual: string;

  @Column({ name: 'max_lawyers', type: 'int' })
  maxAbogados: number;

  @Column({ name: 'max_offices', type: 'int' })
  maxSedes: number;

  @Column({ name: 'leads_access', type: 'boolean', default: false })
  accesoLeads: boolean;

  @Column({ name: 'leads_delay_hours', type: 'int', nullable: true })
  delayLeadsHoras: number | null;

  @Column({ name: 'free_leads_per_month', type: 'int', default: 0 })
  leadsGratisMes: number;

  @Column({
    name: 'extra_lead_price',
    type: 'decimal',
    precision: 6,
    scale: 2,
    nullable: true,
  })
  precioLeadExtra: string | null;

  @Column({ name: 'ranking_visibility', type: 'int', nullable: true })
  visibilidadRanking: number | null;

  @Column({ type: 'varchar', length: 20, nullable: true })
  badge: string | null;

  @Column({ name: 'analytics', type: 'varchar', length: 20, nullable: true })
  analitica: string | null;

  /** Chat online con el cliente: desde Premium y en Enterprise. */
  @Column({ name: 'online_chat', type: 'boolean', default: false })
  chatOnline: boolean;

  @Column({ name: 'is_deleted', type: 'boolean', default: false })
  isDeleted: boolean;
}
