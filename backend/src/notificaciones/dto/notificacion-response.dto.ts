export class NotificacionResponseDto {
  id: number;
  tipo: string;
  titulo: string;
  ruta: string;
  icono: string;
  createdAt: string;
  referenciaId: number;

  static fromRow(row: {
    id: number;
    tipo: string;
    titulo: string;
    ruta: string;
    icono: string;
    createdAt: Date;
    referenciaId: number;
  }): NotificacionResponseDto {
    const dto = new NotificacionResponseDto();
    dto.id = row.id;
    dto.tipo = row.tipo;
    dto.titulo = row.titulo;
    dto.ruta = row.ruta;
    dto.icono = row.icono;
    dto.createdAt = row.createdAt.toISOString();
    dto.referenciaId = row.referenciaId;
    return dto;
  }
}
