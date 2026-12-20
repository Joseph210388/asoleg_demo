// ESQUELETO DEMO: firmas y dependencias reales; la lógica es privada.
import { Injectable, NotImplementedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MailTemplatesService } from '../configuracion/mail-templates.service';
import { MailService } from '../mail/mail.service';
import { AbogadosRepository } from './abogados.repository';
import { AbogadoResponseDto } from './dto/abogado-response.dto';
import { CreateAbogadoDto } from './dto/create-abogado.dto';
import type { SendLawyerMailDto } from './dto/send-lawyer-mail.dto';
import { UpdateAbogadoDto } from './dto/update-abogado.dto';
import { Abogado } from './entities/abogado.entity';

@Injectable()
export class AbogadosService {
  constructor(
    private readonly abogadosRepository: AbogadosRepository,
    private readonly config: ConfigService,
    private readonly mail: MailService,
    private readonly templates: MailTemplatesService,
  ) {}

  /** Un correo por persona, para que nadie vea las direcciones de los demás. */
  async sendMail(
    dto: SendLawyerMailDto,
  ): Promise<{ configured: boolean; sent: number; failed: string[] }> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async create(dto: CreateAbogadoDto): Promise<AbogadoResponseDto> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async findAll(): Promise<
    {
      email: string;
      dni: string | null;
      fotoUrl: string | null;
      planPropio: string | null;
      planInvitado: string | null;
      planDesactualizado: boolean;
      id: number;
      userId: number;
      nombreCompleto: string;
      nombre: string | null;
      apellidos: string | null;
      colegio: string | null;
      numColegiado: string | null;
      ciudad: string | null;
      provincia: string | null;
      verificado: boolean;
    }[]
  > {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async findOne(id: number): Promise<AbogadoResponseDto> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async findFicha(id: number) {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async update(id: number, dto: UpdateAbogadoDto): Promise<AbogadoResponseDto> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  private checkedIdentityOf(abogado: Abogado): {
    fullName: string;
    barNumber: string | null;
    barAssociation: string | null;
  } {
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
