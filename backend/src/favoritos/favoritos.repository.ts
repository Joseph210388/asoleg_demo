// ESQUELETO DEMO: firmas y dependencias reales; la lógica es privada.
import { Injectable, NotImplementedException } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';

/**
 * Favoritos en base de datos (tabla favorites). Por ahora solo se guardan despachos (entity_type = 'bufete').
 * El borrado es lógico: is_deleted = true; las consultas lo ignoran.
 */
@Injectable()
export class FavoritosRepository {
  constructor(@InjectDataSource() private readonly dataSource: DataSource) {}

  async findActiveBufeteIds(userId: number): Promise<number[]> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async bufeteExists(bufeteId: number): Promise<boolean> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /**
   * Marca el despacho como favorito. La restricción única (user_id, entity_type, entity_id)
   * evita duplicados: si estaba borrado, se reactiva. Devuelve true si no estaba activo antes.
   */
  async upsertActiveBufete(userId: number, bufeteId: number): Promise<boolean> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async softDeleteBufete(userId: number, bufeteId: number): Promise<void> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }
}
