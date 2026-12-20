import { Bufete } from '../entities/bufete.entity';

export class BufeteResponseDto {
  id!: number;
  organizacionId!: number;
  nombre!: string;
  tipo!: string;
  modalidad!: string;
  ciudad!: string | null;
  provincia!: string | null;
  verificado!: boolean;
  logoUrl!: string | null;
  telefono?: string | null;
  emailContacto?: string | null;
  webUrl?: string | null;

  static fromEntity(bufete: Bufete, includeContact = false): BufeteResponseDto {
    const dto = new BufeteResponseDto();
    dto.id = bufete.id;
    dto.organizacionId = bufete.organizacionId;
    dto.nombre = bufete.nombre;
    dto.tipo = bufete.tipo;
    dto.modalidad = bufete.modalidad;
    dto.ciudad = bufete.ciudad;
    dto.provincia = bufete.provincia;
    dto.verificado = bufete.verificado;
    dto.logoUrl = bufete.logoUrl;
    if (includeContact) {
      dto.telefono = bufete.telefono;
      dto.emailContacto = bufete.emailContacto;
      dto.webUrl = bufete.webUrl;
    }
    return dto;
  }
}
