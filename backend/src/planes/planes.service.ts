// ESQUELETO DEMO: firmas y dependencias reales; la lógica es privada.
import { Injectable, NotImplementedException } from '@nestjs/common';
import { CreatePlanDto } from './dto/create-plan.dto';
import { PlanResponseDto } from './dto/plan-response.dto';
import { PublicPlanDto } from './dto/public-plan.dto';
import { UpdatePlanDto } from './dto/update-plan.dto';
import { PlanesRepository } from './planes.repository';

@Injectable()
export class PlanesService {
  constructor(private readonly planesRepository: PlanesRepository) {}

  async create(dto: CreatePlanDto): Promise<PlanResponseDto> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async findAll(): Promise<PlanResponseDto[]> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async findPublic(): Promise<PublicPlanDto[]> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async findOne(id: number): Promise<PlanResponseDto> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async update(id: number, dto: UpdatePlanDto): Promise<PlanResponseDto> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async remove(id: number): Promise<void> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }
}
