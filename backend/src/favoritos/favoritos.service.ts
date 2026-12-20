// ESQUELETO DEMO: firmas y dependencias reales; la lógica es privada.
import { Injectable, NotImplementedException } from '@nestjs/common';
import { FavoritosRepository } from './favoritos.repository';

@Injectable()
export class FavoritosService {
  constructor(private readonly repository: FavoritosRepository) {}

  /** Ids de los despachos favoritos activos del usuario. */
  findBufeteIds(userId: number): Promise<number[]> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async addBufete(
    userId: number,
    bufeteId: number,
  ): Promise<{ bufeteId: number; added: boolean }> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** Quitar es idempotente: si ya no estaba, no falla. */
  removeBufete(userId: number, bufeteId: number): Promise<void> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** Importa ids locales. Los despachos que ya no existen se ignoran sin error. */
  async importBufetes(
    userId: number,
    bufeteIds: number[],
  ): Promise<{ imported: number }> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }
}
