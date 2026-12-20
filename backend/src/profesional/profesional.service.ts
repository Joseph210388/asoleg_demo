// ESQUELETO DEMO: firmas y dependencias reales; la lógica es privada.
import { Injectable, NotImplementedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  UpdateDespachoDto,
  UpdateProfesionalPerfilDto,
} from './dto/profesional.dto';
import { PlanChangeService } from './plan-change.service';
import {
  FirmRow,
  LawyerRow,
  ProfesionalRepository,
} from './profesional.repository';
import { TeamRepository } from './team.repository';

@Injectable()
export class ProfesionalService {
  constructor(
    private readonly repository: ProfesionalRepository,
    private readonly planChange: PlanChangeService,
    private readonly team: TeamRepository,
    private readonly config: ConfigService,
  ) {}

  /** El usuario del token debe tener ficha de abogado; sin ella el portal no tiene sentido. */
  private async requireLawyer(userId: number): Promise<LawyerRow> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** El despacho está cerrado hasta que un administrador apruebe al abogado. */
  async requireVerifiedLawyer(userId: number): Promise<LawyerRow> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** Solo el fundador o el titular de la organización editan el despacho. */
  private canEdit(firm: FirmRow): boolean {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async getResumen(userId: number) {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async getPerfil(
    userId: number,
  ): Promise<{
    fullName: string;
    firstName: string;
    lastName: string | null;
    barNumber: string;
    barAssociation: string | null;
    nationalId: string | null;
    city: string | null;
    province: string | null;
    verified: boolean;
  }> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async updatePerfil(
    userId: number,
    dto: UpdateProfesionalPerfilDto,
  ): Promise<{
    fullName: string;
    firstName: string;
    lastName: string | null;
    barNumber: string;
    barAssociation: string | null;
    nationalId: string | null;
    city: string | null;
    province: string | null;
    verified: boolean;
  }> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** El despacho si el abogado es miembro y el plan no lo tiene bloqueado; si no, 404 o 403. */
  private async requireFirm(userId: number, firmId: number): Promise<FirmRow> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async requireEditableFirm(userId: number, firmId: number): Promise<FirmRow> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** Ficha completa del despacho, incluyendo si el abogado puede editarla. */
  async getDespacho(userId: number, firmId: number, lang = 'es') {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** Lista de despachos del abogado con portada, equipo y especialidades. */
  async listDespachos(
    userId: number,
    lang = 'es',
  ): Promise<{
    offices: { used: number; max: number | null };
    seats: { used: number; max: number; pending: number } | null;
    firms: (
      | {
          coverUrl: null;
          photoCount: number;
          memberCount: number;
          specialties: string[];
          id: number;
          ref: string;
          name: string;
          type: string;
          modality: string;
          description: string | null;
          city: string | null;
          province: string | null;
          address: string | null;
          street: string | null;
          streetNumber: string | null;
          floorDoor: string | null;
          postalCode: string | null;
          phone: string | null;
          contactEmail: string | null;
          webUrl: string | null;
          verified: boolean;
          isFounder: boolean;
          isOwner: boolean;
          locked: boolean;
          deactivated: boolean;
          suspended: boolean;
          logoUrl: string | null;
          latitude: number | null;
          longitude: number | null;
        }
      | {
          coverUrl: string;
          photoCount: number;
          memberCount: number;
          specialties: string[];
          id: number;
          ref: string;
          name: string;
          type: string;
          modality: string;
          description: string | null;
          city: string | null;
          province: string | null;
          address: string | null;
          street: string | null;
          streetNumber: string | null;
          floorDoor: string | null;
          postalCode: string | null;
          phone: string | null;
          contactEmail: string | null;
          webUrl: string | null;
          verified: boolean;
          isFounder: boolean;
          isOwner: boolean;
          locked: boolean;
          deactivated: boolean;
          suspended: boolean;
          logoUrl: string | null;
          latitude: number | null;
          longitude: number | null;
        }
    )[];
    lawyerCount: number;
  }> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** Lo usado del plan propio. Los despachos a los que solo está invitado no gastan nada. */
  private async findPlanUsage(
    lawyerId: number,
    firms: FirmRow[],
  ): Promise<{
    offices: { used: number; max: number | null };
    seats: { used: number; max: number; pending: number } | null;
  }> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async updateDespacho(
    userId: number,
    firmId: number,
    dto: UpdateDespachoDto,
  ): Promise<void> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** Con partes nuevas se recompone la línea completa; si no llegan, no se toca ninguna. */
  private mergeAddress(
    firm: FirmRow,
    dto: UpdateDespachoDto,
  ): {
    address: string | null;
    street: string | null;
    streetNumber: string | null;
    floorDoor: string | null;
  } {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** No se puede anunciar una especialidad que no tenga nadie del equipo. */
  private async chooseSpecialties(
    firmId: number,
    categoryIds: number[],
  ): Promise<void> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  private toLanguage(lang: string): string {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async getEspecialidades(userId: number, lang: string) {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }
}
