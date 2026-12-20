// ESQUELETO DEMO: firmas y dependencias reales; la lógica es privada.
import { Injectable, NotImplementedException } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';

export type Charge = {
  id: number;
  plan: string;
  amount: number;
  billingCycle: string;
  periodStart: string;
  periodEnd: string;
  chargedAt: string;
};

export type BillingRow = {
  organizationId: number;
  nombre: string;
  email: string | null;
  plan: string;
  provincia: string | null;
  ciudad: string | null;
  billingCycle: string | null;
  /** Lo que paga la cuenta */
  price: number;
  /** Cupos que conserva la cuenta */
  maxOffices: number;
  maxLawyers: number;
  /** Lo que costaría contratar hoy el mismo plan y ciclo */
  listPrice: number;
  since: string;
  lastChargeAt: string | null;
  lastChargeAmount: number | null;
  nextChargeAt: string | null;
  /** Difiere de `price` si aceptó condiciones nuevas */
  nextChargeAmount: number;
  /** Fecha en la que pasa a Básico, si pidió la baja */
  endsAt: string | null;
  charges: Charge[];
};

@Injectable()
export class BillingService {
  constructor(@InjectDataSource() private readonly dataSource: DataSource) {}

  /** Una fila por cuenta de abogado, con su historial de cobros. */
  findAll(): Promise<BillingRow[]> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }
}
