// ESQUELETO DEMO: firmas y dependencias reales; la lógica es privada.
import { Injectable, NotImplementedException } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';

export type LawyerRow = {
  id: number;
  fullName: string;
  firstName: string | null;
  lastName: string | null;
  barNumber: string;
  barAssociation: string | null;
  /** Cifrado. */
  nationalId: string | null;
  city: string | null;
  province: string | null;
  verified: boolean;
};

export type PlanRow = {
  name: string;
  maxOffices: number;
  maxLawyers: number;
  onlineChat: boolean;
  /** Lo que paga esta cuenta, que puede no coincidir con la tarifa actual */
  price: number | null;
  billingCycle: string | null;
};

export type SubscriptionRow = {
  periodEnd: Date;
  downgradeAt: Date | null;
  keepFirmId: number | null;
};

export type FirmRow = {
  id: number;
  /** Final de la dirección de su ficha pública. */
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
  /** Apagado por el titular */
  deactivated: boolean;
  /** Invitado que no cabe en el plan actual del despacho */
  suspended: boolean;
  logoUrl: string | null;
  latitude: number | null;
  longitude: number | null;
};

type FirmQueryRow = Omit<FirmRow, 'ref'> & { publicCode: string };
export type MemberRow = {
  barNumber: string | null;
  barAssociation: string | null;
  id: number;
  fullName: string;
  city: string | null;
  province: string | null;
  verified: boolean;
  isFounder: boolean;
  suspended: boolean;
  specialties: string[];
  userId: number;
  fotoUrl: string | null;
  /** Correo de acceso: el servicio lo quita a quien no gestiona el despacho. */
  email?: string | null;
};

export type SpecialtyOptionRow = {
  id: number;
  name: string;
  selected: boolean;
};

export type PhotoRow = {
  id: number;
  url: string;
  isCover: boolean;
};

export type CategoryOptionRow = {
  id: number;
  name: string;
  selected: boolean;
};

export type FirmUpdateFields = {
  name?: string;
  description?: string | null;
  modality?: string;
  phone?: string | null;
  contactEmail?: string | null;
  webUrl?: string | null;
  address?: string | null;
  street?: string | null;
  streetNumber?: string | null;
  floorDoor?: string | null;
  postalCode?: string | null;
  city?: string | null;
  province?: string | null;
  latitude?: number | null;
  longitude?: number | null;
};

/**
 * Acceso a datos del portal del profesional. Todas las consultas reciben el id del abogado
 * ya resuelto desde el token, nunca un id libre del cliente.
 */
@Injectable()
export class ProfesionalRepository {
  constructor(@InjectDataSource() private readonly dataSource: DataSource) {}

  async findLawyerByUserId(userId: number): Promise<LawyerRow | null> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async updateLawyer(
    lawyerId: number,
    fields: { city: string | null; province: string | null },
  ): Promise<void> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** Plan de la organización que el abogado titula (su propia suscripción). */
  async findOwnPlan(lawyerId: number): Promise<PlanRow | null> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** Fin del periodo pagado y, si la hay, la baja ya programada. */
  async findOwnSubscription(lawyerId: number): Promise<SubscriptionRow | null> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** Despachos en los que el abogado es miembro activo, con su rol dentro de cada uno. */
  async findFirmsForLawyer(lawyerId: number): Promise<FirmRow[]> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** Devuelve el despacho solo si el abogado es miembro activo; si no, null (no se revela que existe). */
  async findFirmForLawyer(
    lawyerId: number,
    firmId: number,
  ): Promise<FirmRow | null> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** Recibe el despacho completo: el servicio mezcla antes los cambios con los valores actuales. */
  async updateFirm(firmId: number, fields: FirmUpdateFields): Promise<void> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async findMembers(
    firmId: number,
    languageCode: string,
  ): Promise<MemberRow[]> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** Especialidades del despacho (las que se usan en las búsquedas). */
  async findFirmCategories(
    firmId: number,
    languageCode: string,
  ): Promise<string[]> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** Especialidades entre las que puede elegir el despacho: las que cubre su equipo. */
  async findSpecialtyOptions(
    firmId: number,
    languageCode: string,
  ): Promise<SpecialtyOptionRow[]> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** Publica exactamente las elegidas; las demás se marcan como borradas, no se eliminan. */
  async setFirmCategories(
    firmId: number,
    categoryIds: number[],
  ): Promise<void> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** La portada primero: es el orden en el que se publican. */
  async findPhotos(firmId: number): Promise<PhotoRow[]> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async findOrganizationId(firmId: number): Promise<number | null> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** Fotos visibles según el plan de la organización del despacho. */
  async findPhotoLimit(firmId: number): Promise<number> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** Bloquea el despacho para que dos subidas a la vez no superen el límite. */
  async addPhoto(firmId: number, url: string, limit: number): Promise<boolean> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async setCover(firmId: number, photoId: number): Promise<void> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async softDeletePhoto(firmId: number, photoId: number): Promise<void> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async updateLogo(firmId: number, url: string | null): Promise<void> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** Todas las especialidades activas con el nombre en el idioma pedido y si el abogado la tiene marcada. */
  async findCategoriesForLawyer(
    lawyerId: number,
    languageCode: string,
  ): Promise<CategoryOptionRow[]> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }
}
