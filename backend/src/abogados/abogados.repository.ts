// ESQUELETO DEMO: firmas y dependencias reales; la lógica es privada.
import { Injectable, NotImplementedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Abogado } from './entities/abogado.entity';

export type FichaExtras = {
  email: string;
  dniCifrado: string | null;
  categoriaIds: number[];
  descripcion: string | null;
  despachos: LawyerOfficeRow[];
};

/** Despacho en el que está el abogado, sea suyo o de otro. */
export type LawyerOfficeRow = {
  id: number;
  /** Final de la dirección de su ficha pública. */
  ref: string;
  nombre: string;
  logoUrl: string | null;
  direccion: string | null;
  ciudad: string | null;
  provincia: string | null;
  telefono: string | null;
  emailContacto: string | null;
  verificado: boolean;
  /** Oculto en la web porque el plan no lo cubre */
  bloqueado: boolean;
  titular: boolean;
  fundador: boolean;
  suspendido: boolean;
};

export type MailRecipientRow = {
  fullName: string;
  email: string;
  plan: string | null;
  price: number | null;
  billingCycle: string | null;
  listPrice: number | null;
  maxLawyers: number | null;
  maxOffices: number | null;
  maxPhotos: number | null;
};

@Injectable()
export class AbogadosRepository {
  constructor(
    @InjectRepository(Abogado)
    private readonly repo: Repository<Abogado>,
  ) {}

  async findById(id: number): Promise<Abogado | null> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async findAllOrdered(): Promise<Abogado[]> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async save(entity: Abogado): Promise<Abogado> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async softDeleteById(id: number): Promise<void> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async countOrganizacionesOwner(abogadoId: number): Promise<number> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async countBufeteMiembros(abogadoId: number): Promise<number> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /**
   * Lo que la tabla del admin enseña y no viaja con la entidad: correo, DNI cifrado, foto, el plan de
   * su propia cuenta y el del despacho ajeno en el que está invitado (el de más precio si hay varios).
   */
  async findListExtras(): Promise<
    {
      id: number;
      email: string;
      dniCifrado: string | null;
      fotoUrl: string | null;
      planPropio: string | null;
      planInvitado: string | null;
      planDesactualizado: boolean;
    }[]
  > {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** Destinatarios con los datos de su plan, para rellenar los huecos de las plantillas. */
  async findMailRecipients(ids: number[]): Promise<MailRecipientRow[]> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** Datos que no están en la tabla lawyers: email, especialidades y presentación. */
  async findFichaExtras(abogadoId: number): Promise<FichaExtras> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** Sincroniza especialidades sin borrar filas: marca las que sobran y reactiva o crea las elegidas. */
  async replaceCategorias(
    abogadoId: number,
    categoriaIds: number[],
  ): Promise<void> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }
}
