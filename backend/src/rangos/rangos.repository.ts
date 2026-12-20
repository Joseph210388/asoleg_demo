// ESQUELETO DEMO: firmas y dependencias reales; la lógica es privada.
import { Injectable, NotImplementedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Rango } from './entities/rango.entity';

@Injectable()
export class RangosRepository {
  constructor(
    @InjectRepository(Rango)
    private readonly repo: Repository<Rango>,
  ) {}

  findAllOrdered(): Promise<Rango[]> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }
}
