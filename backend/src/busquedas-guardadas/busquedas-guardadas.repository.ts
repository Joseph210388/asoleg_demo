// ESQUELETO DEMO: firmas y dependencias reales; la lógica es privada.
import { Injectable, NotImplementedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { BusquedaGuardadaResponseDto } from './dto/busqueda-guardada-response.dto';
import { BusquedaGuardada } from './entities/busqueda-guardada.entity';

@Injectable()
export class BusquedasGuardadasRepository {
  constructor(
    @InjectRepository(BusquedaGuardada)
    private readonly repo: Repository<BusquedaGuardada>,
  ) {}

  /**
   * Búsquedas activas del usuario con el nombre de la especialidad en su idioma.
   * Se usa SQL directo porque el JOIN con las traducciones no está modelado como relación en TypeORM.
   */
  async findActiveByUser(
    userId: number,
    languageId: number,
  ): Promise<BusquedaGuardadaResponseDto[]> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async countActiveByUser(userId: number): Promise<number> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** Busca una igual activa: misma zona (sin mayúsculas) y misma especialidad (NULL = todas). */
  async findActiveDuplicate(
    userId: number,
    ubicacion: string,
    categoriaId: number | null,
  ): Promise<BusquedaGuardada | null> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async insert(
    userId: number,
    ubicacion: string,
    categoriaId: number | null,
  ): Promise<BusquedaGuardada> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /**
   * Borrado lógico restringido al dueño: si la búsqueda no es suya o ya estaba borrada,
   * no afecta a ninguna fila y el servicio responde 404.
   */
  async softDeleteOwned(userId: number, id: number): Promise<boolean> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }
}
