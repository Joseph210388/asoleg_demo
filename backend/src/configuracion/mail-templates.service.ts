// ESQUELETO DEMO: firmas y dependencias reales; la lógica es privada.
import { Injectable, NotImplementedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MailTemplateDto } from './dto/mail-template.dto';
import { MailTemplate } from './entities/mail-template.entity';

/** Plantilla que envía sola el aviso de mejoras: se puede editar, no borrar. */
export const IMPROVEMENT_TEMPLATE_CODE = 'mejora';

@Injectable()
export class MailTemplatesService {
  constructor(
    @InjectRepository(MailTemplate)
    private readonly repo: Repository<MailTemplate>,
  ) {}

  findAll(): Promise<MailTemplate[]> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async findOne(id: number): Promise<MailTemplate> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async findImprovement(): Promise<MailTemplate> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  create({ name, subject, html }: MailTemplateDto): Promise<MailTemplate> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async update(
    id: number,
    { name, subject, html }: MailTemplateDto,
  ): Promise<MailTemplate> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async remove(id: number): Promise<{ deleted: true }> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }
}
