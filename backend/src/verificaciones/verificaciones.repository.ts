// ESQUELETO DEMO: firmas y dependencias reales; la lógica es privada.
import { Injectable, NotImplementedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Verificacion } from './entities/verificacion.entity';

@Injectable()
export class VerificacionesRepository {
  constructor(
    @InjectRepository(Verificacion)
    private readonly repo: Repository<Verificacion>,
  ) {}

  findAllOrdered(): Promise<Verificacion[]> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  save(entity: Verificacion): Promise<Verificacion> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }
}
