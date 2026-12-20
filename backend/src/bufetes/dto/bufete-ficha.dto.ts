import { readAddressParts } from '../../profesional/firm-address';
import { Bufete } from '../entities/bufete.entity';
import type {
  BufeteMemberRow,
  BufeteOwnershipRow,
} from '../bufetes.repository';

/** Ficha completa de un despacho para el panel de administración. */
export class BufeteFichaDto {
  static from(
    bufete: Bufete,
    ownership: BufeteOwnershipRow | null,
    abogados: BufeteMemberRow[],
    fotos: { id: number; url: string; isCover: boolean }[],
  ) {
    return {
      id: bufete.id,
      nombre: bufete.nombre,
      tipo: bufete.tipo,
      modalidad: bufete.modalidad,
      descripcion: bufete.descripcion,
      telefono: bufete.telefono,
      emailContacto: bufete.emailContacto,
      webUrl: bufete.webUrl,
      direccion: bufete.direccion,
      ...readAddressParts({
        street: bufete.street,
        streetNumber: bufete.streetNumber,
        floorDoor: bufete.floorDoor,
        address: bufete.direccion,
      }),
      postalCode: bufete.postalCode,
      ciudad: bufete.ciudad,
      provincia: bufete.provincia,
      verificado: bufete.verificado,
      createdAt: bufete.createdAt,
      organizacionNombre: ownership?.organizacionNombre ?? null,
      planNombre: ownership?.planNombre ?? null,
      titularNombre: ownership?.titularNombre ?? null,
      titularId: ownership?.titularId ?? null,
      titularColegiado: ownership?.titularColegiado ?? null,
      titularEmail: ownership?.titularEmail ?? null,
      titularFoto: ownership?.titularFoto ?? null,
      // Sin titular no hay a quién verificar: no bloquea el sello del despacho
      titularVerificado: ownership?.titularVerificado ?? true,
      bloqueado: ownership?.bloqueado ?? false,
      latitud: ownership?.latitud ?? null,
      longitud: ownership?.longitud ?? null,
      abogados,
      logoUrl: bufete.logoUrl,
      fotos,
    };
  }
}
