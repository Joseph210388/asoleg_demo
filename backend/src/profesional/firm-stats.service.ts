// ESQUELETO DEMO: firmas y dependencias reales; la lógica es privada.
import { Injectable, NotImplementedException } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { ProfesionalService } from './profesional.service';

export const STATS_PERIODS = [7, 30, 90];

type Metric = { current: number; previous: number };
type DayRow = {
  date: string;
  views: number;
  inquiries: number;
  messages: number;
};
type Firm = { id: number; name: string };
// Sin nombre: la consulta llegó sin especialidad y la pantalla le pone su propio rótulo
type SpecialtyRow = { name: string | null; total: number };

export type FirmStats =
  | { available: false }
  | {
      available: true;
      days: number;
      /** Todos los despachos que puede elegir el titular */
      firms: Firm[];
      /** Despacho al que se limitan las cifras; null si son de todos */
      firmId: number | null;
      specialties: SpecialtyRow[];
      totals: { views: Metric; inquiries: Metric; messages: Metric };
      series: DayRow[];
      waiting: number;
      team: {
        id: number;
        name: string;
        open: number;
        unread: number;
        messages: number;
      }[];
    };

/** Estadísticas de los despachos del titular: solo con un plan que incluya analítica. */
@Injectable()
export class FirmStatsService {
  constructor(
    @InjectDataSource() private readonly db: DataSource,
    private readonly profesional: ProfesionalService,
  ) {}

  async get(
    userId: number,
    days: number,
    lang: string,
    firmId?: number,
  ): Promise<FirmStats> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** El id llega del navegador: solo sirve para acotar entre los despachos ya autorizados. */
  private selectFirmIds(firms: Firm[], firmId?: number): number[] {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** Despachos en activo de la organización del titular; ninguno si su plan no incluye analítica. */
  private findFirms(lawyerId: number): Promise<Firm[]> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  private findDays(firmIds: number[], days: number): Promise<DayRow[]> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** Solo recuentos: el titular ve cuánto trabaja cada abogado, nunca qué se habla ni con quién. */
  private findTeam(
    firmIds: number[],
    days: number,
  ): Promise<Extract<FirmStats, { available: true }>['team']> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** Consultas nuevas del periodo por especialidad, con el mismo corte de día que el resto. */
  private findSpecialties(
    firmIds: number[],
    days: number,
    lang: string,
  ): Promise<SpecialtyRow[]> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  private async countWaiting(firmIds: number[]): Promise<number> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }
}
