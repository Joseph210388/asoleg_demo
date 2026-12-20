// ESQUELETO DEMO: firmas y dependencias reales; la lógica es privada.
import { Injectable, NotImplementedException } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource, EntityManager } from 'typeorm';

export type SeatsRow = {
  /** -1 = sin límite */
  max: number;
  /** Abogados que ya están en algún despacho activo de la organización */
  members: number;
  /** Invitaciones vivas a cuentas que todavía no son miembros: también reservan plaza */
  pending: number;
};

export type PendingInvitationRow = {
  id: number;
  email: string;
  expiresAt: Date;
};

export type ReceivedInvitationRow = {
  id: number;
  firmName: string;
  city: string | null;
  invitedBy: string;
  expiresAt: Date;
};

export type InvitationTargetRow = {
  firmId: number;
  organizationId: number;
  locked: boolean;
};

/** Acceso a datos del equipo: miembros e invitaciones. */
@Injectable()
export class TeamRepository {
  constructor(@InjectDataSource() private readonly dataSource: DataSource) {}

  transaction<T>(work: (manager: EntityManager) => Promise<T>): Promise<T> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** Bloquea la organización para que dos operaciones a la vez no superen las plazas del plan. */
  async lockOrganizationOfFirm(
    manager: EntityManager,
    firmId: number,
  ): Promise<number | null> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async findSeats(
    organizationId: number,
    manager: EntityManager = this.dataSource.manager,
  ): Promise<SeatsRow> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** Cuenta de un abogado verificado con ese correo (ya en minúsculas); null si no existe o no está verificado. */
  async findVerifiedLawyerUserId(
    manager: EntityManager,
    email: string,
  ): Promise<number | null> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async isOrganizationMember(
    manager: EntityManager,
    organizationId: number,
    userId: number,
  ): Promise<boolean> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async isFirmMember(
    manager: EntityManager,
    firmId: number,
    userId: number,
  ): Promise<boolean> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async hasPendingInvitation(
    manager: EntityManager,
    firmId: number,
    userId: number,
  ): Promise<boolean> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async createInvitation(
    manager: EntityManager,
    firmId: number,
    invitedByUserId: number,
    destinationUserId: number,
    email: string,
    token: string,
  ): Promise<void> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async findPendingInvitations(
    firmId: number,
  ): Promise<PendingInvitationRow[]> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async cancelFirmInvitation(
    firmId: number,
    invitationId: number,
  ): Promise<boolean> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** Las que puede contestar la cuenta a la que van dirigidas. */
  async findReceivedInvitations(
    userId: number,
  ): Promise<ReceivedInvitationRow[]> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** Solo devuelve la invitación si va dirigida a la cuenta de este usuario. */
  async findInvitationFor(
    manager: EntityManager,
    userId: number,
    invitationId: number,
  ): Promise<InvitationTargetRow | null> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async closeInvitation(
    manager: EntityManager,
    invitationId: number,
    status: 'aceptada' | 'cancelada',
    lawyerId: number,
  ): Promise<void> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** Quien ya estuvo y se fue recupera su fila; la fecha nueva lo pone al final de la cola del plan. */
  async addMember(
    manager: EntityManager,
    firmId: number,
    lawyerId: number,
  ): Promise<void> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** Da de baja a un miembro invitado; el fundador y el titular no se pueden quitar. */
  async removeMember(
    manager: EntityManager,
    firmId: number,
    lawyerId: number,
  ): Promise<boolean> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }
}
