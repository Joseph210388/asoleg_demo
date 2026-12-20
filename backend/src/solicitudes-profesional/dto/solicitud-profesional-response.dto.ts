import { SolicitudProfesional } from '../entities/solicitud-profesional.entity';

export class SolicitudProfesionalResponseDto {
  id!: number;
  nombre!: string;
  apellidos!: string;
  email!: string;
  numColegiado!: string;
  colegio!: string | null;
  /** Solo se rellena en el listado del admin. */
  dni?: string | null;
  categoriaId!: number | null;
  categoriaNombre!: string | null;
  practica!: string | null;
  provincia!: string;
  ciudad!: string;
  estado!: string;
  denyReason!: string | null;
  reviewedAt!: string | null;
  activatedAt!: string | null;
  createdAt!: string;

  static fromEntity(
    entity: SolicitudProfesional,
    categoriaNombre: string | null = null,
  ): SolicitudProfesionalResponseDto {
    const dto = new SolicitudProfesionalResponseDto();
    dto.id = entity.id;
    dto.nombre = entity.nombre;
    dto.apellidos = entity.apellidos;
    dto.email = entity.email;
    dto.numColegiado = entity.numColegiado;
    dto.colegio = entity.colegio;
    dto.categoriaId = entity.categoriaId;
    dto.categoriaNombre = categoriaNombre;
    dto.practica = entity.practica;
    dto.provincia = entity.provincia;
    dto.ciudad = entity.ciudad;
    dto.estado = entity.estado;
    dto.denyReason = entity.denyReason;
    dto.reviewedAt = entity.reviewedAt ? entity.reviewedAt.toISOString() : null;
    dto.activatedAt = entity.activatedAt
      ? entity.activatedAt.toISOString()
      : null;
    dto.createdAt = entity.createdAt.toISOString();
    return dto;
  }
}
