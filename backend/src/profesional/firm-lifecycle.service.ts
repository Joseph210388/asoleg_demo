// ESQUELETO DEMO: firmas y dependencias reales; la lógica es privada.
import { Injectable, NotImplementedException } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource, type EntityManager } from 'typeorm';
import type { CreateDespachoDto } from './dto/firm-lifecycle.dto';
import { PlanChangeService } from './plan-change.service';
import {
  ProfesionalRepository,
  type FirmRow,
  type LawyerRow,
} from './profesional.repository';
import { ProfesionalService } from './profesional.service';

/** Alta, activación y baja de los despachos del abogado. Los desactivados no gastan plaza del plan. */
@Injectable()
export class FirmLifecycleService {
  constructor(
    @InjectDataSource() private readonly dataSource: DataSource,
    private readonly repository: ProfesionalRepository,
    private readonly profesional: ProfesionalService,
    private readonly planChange: PlanChangeService,
  ) {}

  /** El despacho nace sin verificar: eso lo confirma el equipo de ASOLEG. */
  async create(
    userId: number,
    dto: CreateDespachoDto,
  ): Promise<{ id: number }> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** Activar también recupera uno bloqueado por el plan, siempre que quepa. */
  async setActive(
    userId: number,
    firmId: number,
    active: boolean,
  ): Promise<{ active: boolean }> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** Borrado lógico: desaparece del portal y de la web, pero el equipo de ASOLEG puede recuperarlo. */
  async remove(userId: number, firmId: number): Promise<{ deleted: true }> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** Cierto si el plan del abogado admite otro despacho activo; decide si el botón de añadir está disponible. */
  async canAdd(userId: number): Promise<boolean> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** Antes de contar plazas se aplica una baja de plan ya vencida. */
  private async requireReadyLawyer(userId: number): Promise<LawyerRow> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** Solo el titular de la organización decide si el despacho sigue publicado o existe. */
  private async requireOwnedFirm(
    userId: number,
    firmId: number,
  ): Promise<FirmRow> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  private async ownOrganizationId(
    manager: EntityManager,
    lawyerId: number,
  ): Promise<number | null> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** Bloquea la organización para que dos altas a la vez no superen el límite. */
  private async hasRoom(
    manager: EntityManager,
    organizationId: number,
  ): Promise<boolean> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  private async requireRoom(
    manager: EntityManager,
    organizationId: number,
  ): Promise<void> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }
}
