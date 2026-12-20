import { Cliente } from '../entities/cliente.entity';

export class ClienteResponseDto {
  id!: number;
  userId!: number;
  nombre!: string;
  apellidos!: string;
  telefono!: string | null;
  provincia!: string | null;
  fotoUrl!: string | null;

  static fromEntity(cliente: Cliente): ClienteResponseDto {
    const dto = new ClienteResponseDto();
    dto.id = cliente.id;
    dto.userId = cliente.userId;
    dto.nombre = cliente.nombre;
    dto.apellidos = cliente.apellidos;
    dto.telefono = cliente.telefono;
    dto.provincia = cliente.provincia;
    dto.fotoUrl = cliente.fotoUrl;
    return dto;
  }
}
