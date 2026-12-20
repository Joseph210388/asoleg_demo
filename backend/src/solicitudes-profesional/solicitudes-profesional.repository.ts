// ESQUELETO DEMO: firmas y dependencias reales; la lógica es privada.
import { Injectable, NotImplementedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SolicitudProfesional } from './entities/solicitud-profesional.entity';

@Injectable()
export class SolicitudesProfesionalRepository {
  constructor(
    @InjectRepository(SolicitudProfesional)
    private readonly repo: Repository<SolicitudProfesional>,
  ) {}

  save(entity: SolicitudProfesional): Promise<SolicitudProfesional> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  findById(id: number): Promise<SolicitudProfesional | null> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  findPendingByEmail(email: string): Promise<SolicitudProfesional | null> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  findByActivationToken(token: string): Promise<SolicitudProfesional | null> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  findAllOrdered(): Promise<SolicitudProfesional[]> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** Para activación: solo aprobada, token vivo y aún no activada. */
  findApprovedOpenByToken(token: string): Promise<SolicitudProfesional | null> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }
}
