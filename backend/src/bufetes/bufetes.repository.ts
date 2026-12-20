// ESQUELETO DEMO: firmas y dependencias reales; la lógica es privada.
import { Injectable, NotImplementedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Bufete } from './entities/bufete.entity';

/** Respuesta del carrusel: zona de la ficha de origen y los despachos recomendados. */
export type RecommendedBufetesResponse = {
  ciudad: string | null;
  provincia: string | null;
  items: RecommendedBufeteRow[];
};

/** Fila de despacho recomendado tal como la devuelve la consulta SQL (alias en camelCase). */
export type RecommendedBufeteRow = {
  id: number;
  /** Final de la dirección de su ficha pública. */
  ref: string;
  nombre: string;
  ciudad: string | null;
  provincia: string | null;
  logoUrl: string | null;
  verificado: boolean;
  categoriaNombre: string | null;
  planTier: string | null;
};
export type BufeteOwnershipRow = {
  organizacionNombre: string | null;
  planNombre: string | null;
  titularNombre: string | null;
  titularId: number | null;
  titularColegiado: string | null;
  titularEmail: string | null;
  titularFoto: string | null;
  titularVerificado: boolean;
  /** Fuera de la web por el límite del plan */
  bloqueado: boolean;
  desactivado: boolean;
  latitud: number | null;
  longitud: number | null;
};

export type BufeteMemberRow = {
  id: number;
  nombre: string;
  numColegiado: string | null;
  colegio: string | null;
  email: string | null;
  verificado: boolean;
  fundador: boolean;
  titular: boolean;
  /** No cabe en el plan actual */
  suspendido: boolean;
  fotoUrl: string | null;
};

export type PublicLawyerRow = {
  id: number;
  nombre: string;
  fotoUrl: string | null;
  colegio: string | null;
  numColegiado: string | null;
  especialidades: string[];
};

@Injectable()
export class BufetesRepository {
  constructor(
    @InjectRepository(Bufete)
    private readonly repo: Repository<Bufete>,
  ) {}

  async findById(id: number): Promise<Bufete | null> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** Para la web pública: se busca por el código de la dirección, nunca por el número interno. */
  async findPublishedByRef(ref: string): Promise<Bufete | null> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** Para la web pública: un despacho bloqueado es como si no existiera. */
  async findPublishedById(id: number): Promise<Bufete | null> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  private findPublishedWhere(
    condition: string,
    params: Record<string, string | number>,
  ): Promise<Bufete | null> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** Qué es «publicado»: ni borrado, ni bloqueado, ni desactivado, ni de un titular sin verificar. */
  private publishedQuery() {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async findAllOrdered(): Promise<Bufete[]> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** Solo bufetes con coordenadas para el mapa público (Leaflet). */
  async findForMap(filters: {
    ids?: number[];
    provincia?: string;
    ciudad?: string;
    ubicacion?: string;
    q?: string;
    categoriaId?: number;
    sort?: 'relevance' | 'recent';
    lat?: number;
    lng?: number;
    radiusKm?: number;
    minLat?: number;
    maxLat?: number;
    minLng?: number;
    maxLng?: number;
  }): Promise<Bufete[]> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /**
   * Especialidad que se muestra de cada bufete (popups y tarjetas).
   * Si el usuario buscó una especialidad concreta, se muestra esa; si no, la primera asignada.
   * Así una búsqueda de "Derecho Civil" no enseña "Derecho Inmobiliario" como etiqueta.
   */
  async getPrimaryCategoriesForBufetes(
    bufeteIds: number[],
    lang = 'es',
    preferredCategoryId?: number,
  ): Promise<Map<number, { name: string; all: string[] }>> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /**
   * Otros despachos para la ficha: primero los de la misma ciudad, dentro de ella por plan y
   * verificación, y en orden aleatorio para no enseñar siempre los mismos.
   */
  async findRecommendedForBufete(
    bufeteId: number,
    limit: number,
    area: { ciudad: string | null; provincia: string | null },
    lang = 'es',
  ): Promise<RecommendedBufeteRow[]> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** Plan de pago de cada despacho, para pintar su insignia; el Básico no aparece. */
  async getPlanTiers(bufeteIds: number[]): Promise<Map<number, string>> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** Columnas de la tabla del admin que no viven en el despacho: plan, titular y número de abogados. */
  async findAdminListExtras(): Promise<
    {
      id: number;
      planNombre: string | null;
      titularNombre: string | null;
      abogados: number;
    }[]
  > {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** Datos de la organización de un despacho para la ficha del panel de admin. */
  async findOwnership(bufeteId: number): Promise<BufeteOwnershipRow | null> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** Abogados del despacho para la ficha del administrador; el titular primero. */
  async findMembers(bufeteId: number): Promise<BufeteMemberRow[]> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /**
   * Abogados que se publican en la ficha: verificados y con plaza. Solo datos profesionales,
   * nunca el correo ni el DNI.
   */
  async getPublicLawyers(
    bufeteId: number,
    lang = 'es',
  ): Promise<PublicLawyerRow[]> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** Todas las fotos, también las que el plan ya no publica: el admin las revisa. */
  async findAllPhotos(
    bufeteId: number,
  ): Promise<{ id: number; url: string; isCover: boolean }[]> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** Galería pública: la portada primero y solo tantas como permita el plan. */
  async getPublicPhotos(bufeteId: number): Promise<string[]> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** Todas las especialidades activas de un bufete, en el idioma pedido y ordenadas por nombre. */
  async getAllCategoryNamesForBufete(
    bufeteId: number,
    lang = 'es',
  ): Promise<string[]> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** Plan de una organización activa; null si no existe. Define cuántos despachos y qué tipo puede tener. */
  async findOrganizationPlan(
    organizacionId: number,
  ): Promise<{
    plan: string;
    maxOffices: number;
    ownerVerified: boolean | null;
  } | null> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** Despachos activos de una organización, sin contar el que se está editando. */
  async countActiveFirmsInOrganization(
    organizacionId: number,
    excludeBufeteId?: number,
  ): Promise<number> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async save(entity: Bufete): Promise<Bufete> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async softDeleteById(id: number): Promise<void> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }
}
