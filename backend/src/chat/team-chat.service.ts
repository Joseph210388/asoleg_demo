// ESQUELETO DEMO: firmas y dependencias reales; la lógica es privada.
import { Injectable, NotImplementedException } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { MessageCipher } from './message-cipher';

type ContactRow = {
  firmId: number;
  firmName: string;
  lawyerId: number;
  name: string;
  /** Ruta privada: solo la sirve el servidor a sus compañeros */
  fotoUrl: string | null;
  lastMessage: Buffer | null;
  lastMessageAt: Date | null;
  unread: number;
};

type StoredTeamMessage = {
  id: number;
  own: boolean;
  body: Buffer;
  createdAt: Date;
};

/**
 * Mensajes uno a uno entre abogados del mismo despacho. Una conversación solo existe para sus dos
 * participantes, también frente al administrador, y solo mientras ambos sigan en el equipo.
 */
@Injectable()
export class TeamChatService {
  constructor(
    @InjectDataSource() private readonly db: DataSource,
    private readonly cipher: MessageCipher,
  ) {}

  /** Compañeros a los que se puede escribir, con la conversación que ya haya con cada uno. */
  async findContacts(
    userId: number,
  ): Promise<
    {
      lastMessage: string | null;
      firmId: number;
      firmName: string;
      lawyerId: number;
      name: string;
      fotoUrl: string | null;
      lastMessageAt: Date | null;
      unread: number;
    }[]
  > {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** Abre la conversación con un compañero y la da por leída. */
  async findThread(
    userId: number,
    firmId: number,
    otherId: number,
  ): Promise<{
    messages: { body: string; id: number; own: boolean; createdAt: Date }[];
    readAt: Date | null;
  }> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** La conversación se crea con el primer mensaje: abrir a un compañero sin escribirle no deja rastro. */
  async send(
    userId: number,
    firmId: number,
    otherId: number,
    text: string,
  ): Promise<{ id: number }> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  private requireLawyer(userId: number): Promise<number> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** Devuelve mi id si los dos estamos en activo en ese despacho; si no, como si no existiera. */
  private async requireColleague(
    userId: number,
    firmId: number,
    otherId: number,
  ): Promise<number> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }
}
