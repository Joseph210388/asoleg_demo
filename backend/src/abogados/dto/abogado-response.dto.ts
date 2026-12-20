import { Abogado } from '../entities/abogado.entity';

export class AbogadoResponseDto {
  id!: number;
  userId!: number;
  nombreCompleto!: string;
  nombre!: string | null;
  apellidos!: string | null;
  colegio!: string | null;
  numColegiado!: string | null;
  ciudad!: string | null;
  provincia!: string | null;
  verificado!: boolean;

  static fromEntity(abogado: Abogado): AbogadoResponseDto {
    const dto = new AbogadoResponseDto();
    dto.id = abogado.id;
    dto.userId = abogado.userId;
    dto.nombreCompleto = abogado.nombreCompleto;
    dto.nombre = abogado.nombre;
    dto.apellidos = abogado.apellidos;
    dto.colegio = abogado.colegio;
    dto.numColegiado = abogado.numColegiado;
    dto.ciudad = abogado.ciudad;
    dto.provincia = abogado.provincia;
    dto.verificado = abogado.verificado;
    return dto;
  }
}
