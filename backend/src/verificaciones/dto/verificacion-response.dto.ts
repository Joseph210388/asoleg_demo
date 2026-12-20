import { Verificacion } from '../entities/verificacion.entity';

export class VerificacionResponseDto {
  id!: number;
  abogadoId!: number | null;
  bufeteId!: number | null;
  tipoEntidad!: string;
  numColegiado!: string | null;
  resultado!: string;
  fuente!: string | null;
  checkedBy!: number | null;
  checkedAt!: Date;

  static fromEntity(v: Verificacion): VerificacionResponseDto {
    const dto = new VerificacionResponseDto();
    dto.id = v.id;
    dto.abogadoId = v.abogadoId;
    dto.bufeteId = v.bufeteId;
    dto.tipoEntidad = v.tipoEntidad;
    dto.numColegiado = v.numColegiado;
    dto.resultado = v.resultado;
    dto.fuente = v.fuente;
    dto.checkedBy = v.checkedBy;
    dto.checkedAt = v.checkedAt;
    return dto;
  }
}
