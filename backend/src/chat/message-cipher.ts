// ESQUELETO DEMO: firmas y dependencias reales; la lógica es privada.
import { Injectable, NotImplementedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

/** Primer byte de un mensaje cifrado: permite cambiar de método y saber cuáles faltan por cifrar. */
export const CIPHER_VERSION = 1;

export function sealMessage(text: string, key: string): Buffer {
  throw new Error('Lógica privada: disponible solo en la versión completa');
}

export function openMessage(stored: Buffer, key: string): string {
  throw new Error('Lógica privada: disponible solo en la versión completa');
}

/** Cifra lo que se guarda en chat_messages: quien vea la base de datos o una copia no puede leerlo. */
@Injectable()
export class MessageCipher {
  private readonly key: string;

  constructor(config: ConfigService) {}

  seal(text: string): Buffer {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  open(stored: Buffer): string {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }
}
