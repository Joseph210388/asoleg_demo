// ESQUELETO DEMO: firmas y dependencias reales; la lógica es privada.
import { Injectable, NotImplementedException } from '@nestjs/common';
import { RangoResponseDto } from './dto/rango-response.dto';
import { RangosRepository } from './rangos.repository';

@Injectable()
export class RangosService {
  constructor(private readonly repository: RangosRepository) {}

  async findAll(): Promise<RangoResponseDto[]> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }
}
