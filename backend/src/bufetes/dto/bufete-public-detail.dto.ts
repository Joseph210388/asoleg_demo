import type { PublicLawyerRow } from '../bufetes.repository';
import { buildPublicRef } from '../../shared/public-ref';
import { Bufete } from '../entities/bufete.entity';

/** Ficha pública de un despacho (estilo portal inmobiliario). */
export class BufetePublicDetailDto {
  id!: number;
  /** Final de la dirección de esta ficha. */
  ref!: string;
  nombre!: string;
  tipo!: string;
  modalidad!: string;
  descripcion!: string | null;
  logoUrl!: string | null;
  /** Galería, con la portada primero. */
  fotos!: string[];
  direccion!: string | null;
  ciudad!: string | null;
  provincia!: string | null;
  latitud!: number | null;
  longitud!: number | null;
  verificado!: boolean;
  verificadoAt!: string | null;
  categoriaNombre!: string | null;
  /** Todas las especialidades del despacho (sección "Categoría legal" de la ficha). */
  categorias!: string[];
  telefono!: string | null;
  emailContacto!: string | null;
  /** Plan de pago del despacho (insignia); null en el Básico. */
  planTier!: string | null;
  webUrl!: string | null;
  abogados!: PublicLawyerRow[];

  static fromEntity(
    bufete: Bufete,
    categorias: string[] = [],
  ): BufetePublicDetailDto {
    const dto = new BufetePublicDetailDto();
    dto.id = bufete.id;
    dto.ref = buildPublicRef(
      bufete.nombre,
      bufete.ciudad,
      bufete.codigoPublico,
    );
    dto.nombre = bufete.nombre;
    dto.tipo = bufete.tipo;
    dto.modalidad = bufete.modalidad;
    dto.descripcion = bufete.descripcion;
    dto.logoUrl = bufete.logoUrl;
    dto.direccion = bufete.direccion;
    dto.ciudad = bufete.ciudad;
    dto.provincia = bufete.provincia;
    dto.latitud = bufete.latitud;
    dto.longitud = bufete.longitud;
    dto.verificado = bufete.verificado;
    dto.verificadoAt = bufete.verificadoAt?.toISOString() ?? null;
    dto.categorias = categorias;
    dto.categoriaNombre = categorias[0] ?? null;
    dto.telefono = bufete.telefono;
    dto.emailContacto = bufete.emailContacto;
    dto.webUrl = bufete.webUrl;
    return dto;
  }
}
