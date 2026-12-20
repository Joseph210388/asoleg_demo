// ESQUELETO DEMO: firmas y dependencias reales; la lógica es privada.
import { Injectable, NotImplementedException } from '@nestjs/common';
import type { EntityManager } from 'typeorm';
import { ProfesionalService } from './profesional.service';
import { TeamRepository } from './team.repository';

@Injectable()
export class TeamService {
  constructor(
    private readonly repository: TeamRepository,
    private readonly profile: ProfesionalService,
  ) {}

  /**
   * La respuesta es la misma exista o no una cuenta con ese correo: aquí no se consulta, para que
   * el formulario no sirva para averiguar quién está registrado. Solo podrá aceptarla un abogado
   * aprobado que entre con ese correo.
   */
  async invite(
    userId: number,
    firmId: number,
    email: string,
    lang: string,
  ): Promise<void> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async cancelInvitation(
    userId: number,
    firmId: number,
    invitationId: number,
    lang: string,
  ): Promise<void> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async removeMember(
    userId: number,
    firmId: number,
    lawyerId: number,
    lang: string,
  ): Promise<void> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** Salirse se permite también estando suspendido, así que no se exige acceso al despacho. */
  async leave(userId: number, firmId: number): Promise<{ left: boolean }> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async accept(
    userId: number,
    invitationId: number,
  ): Promise<{ accepted: boolean }> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async reject(
    userId: number,
    invitationId: number,
  ): Promise<{ rejected: boolean }> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  private async dropMember(firmId: number, lawyerId: number): Promise<void> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  private async requireOrganization(
    manager: EntityManager,
    firmId: number,
  ): Promise<number> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  private async requireInvitation(
    manager: EntityManager,
    userId: number,
    invitationId: number,
  ) {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }
}
