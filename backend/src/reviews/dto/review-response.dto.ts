import { Review } from '../entities/review.entity';

export class ReviewResponseDto {
  id!: number;
  userId!: number;
  bufeteId!: number;
  puntuacion!: number;
  comentario!: string | null;
  status!: string;
  createdAt!: Date;

  static fromEntity(r: Review): ReviewResponseDto {
    const dto = new ReviewResponseDto();
    dto.id = r.id;
    dto.userId = r.userId;
    dto.bufeteId = r.bufeteId;
    dto.puntuacion = r.puntuacion;
    dto.comentario = r.comentario;
    dto.status = r.status;
    dto.createdAt = r.createdAt;
    return dto;
  }
}
