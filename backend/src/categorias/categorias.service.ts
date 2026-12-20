// ESQUELETO DEMO: firmas y dependencias reales; la lógica es privada.
import { Injectable, NotImplementedException } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { CategoriaResponseDto } from './dto/categoria-response.dto';

@Injectable()
export class CategoriasService {
  constructor(@InjectDataSource() private readonly dataSource: DataSource) {}

  /**
   * Listado público con nombre traducido (es por defecto, en si code=en).
   */
  async findAll(lang = 'es'): Promise<CategoriaResponseDto[]> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }
}
