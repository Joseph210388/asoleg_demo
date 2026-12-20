import { buildPublicRef } from '../../shared/public-ref';
import { Bufete } from '../entities/bufete.entity';

/** Datos públicos para marcadores en el mapa. */
export class BufeteMapMarkerDto {
  id!: number;
  /** Final de la dirección de su ficha pública. */
  ref!: string;
  nombre!: string;
  ciudad!: string | null;
  provincia!: string | null;
  direccion!: string | null;
  latitud!: number | null;
  longitud!: number | null;
  verificado!: boolean;
  modalidad!: string;
  verificadoAt!: string | null;
  logoUrl!: string | null;
  categoriaNombre!: string | null;
  /** Todas las especialidades: sirven para filtrar y para el "+N". */
  categorias!: string[];
  telefono!: string | null;
  emailContacto!: string | null;
  /** Plan de pago del despacho (insignia); null en el Básico. */
  planTier!: string | null;

  static fromEntity(
    bufete: Bufete,
    categoria?: { name: string; all: string[] },
    options?: { allowMissingCoordinates?: boolean },
  ): BufeteMapMarkerDto | null {
    const hasCoords = bufete.latitud != null && bufete.longitud != null;
    if (!hasCoords && !options?.allowMissingCoordinates) {
      return null;
    }
    const dto = new BufeteMapMarkerDto();
    dto.id = bufete.id;
    dto.ref = buildPublicRef(
      bufete.nombre,
      bufete.ciudad,
      bufete.codigoPublico,
    );
    dto.nombre = bufete.nombre;
    dto.ciudad = bufete.ciudad;
    dto.provincia = bufete.provincia;
    dto.direccion = bufete.direccion;
    dto.latitud = bufete.latitud ?? null;
    dto.longitud = bufete.longitud ?? null;
    dto.verificado = bufete.verificado;
    dto.modalidad = bufete.modalidad;
    dto.verificadoAt = bufete.verificadoAt?.toISOString() ?? null;
    dto.logoUrl = bufete.logoUrl;
    dto.categoriaNombre = categoria?.name ?? null;
    dto.categorias = categoria?.all ?? [];
    dto.telefono = bufete.telefono;
    dto.emailContacto = bufete.emailContacto;
    return dto;
  }
}
