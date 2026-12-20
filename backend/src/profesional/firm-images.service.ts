// ESQUELETO DEMO: firmas y dependencias reales; la lógica es privada.
import { Injectable, NotImplementedException } from '@nestjs/common';
import { MediaService, type UploadedFilePayload } from '../media/media.service';
import { ProfesionalRepository } from './profesional.repository';
import { ProfesionalService } from './profesional.service';

/** Logo y galería del despacho. Toda operación comprueba antes que el abogado pueda editarlo. */
@Injectable()
export class FirmImagesService {
  constructor(
    private readonly repository: ProfesionalRepository,
    private readonly profesional: ProfesionalService,
    private readonly media: MediaService,
  ) {}

  async changeLogo(
    userId: number,
    firmId: number,
    file: UploadedFilePayload | undefined,
  ) {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async removeLogo(userId: number, firmId: number) {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async addPhoto(
    userId: number,
    firmId: number,
    file: UploadedFilePayload | undefined,
  ) {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async setCover(userId: number, firmId: number, photoId: number) {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async removePhoto(userId: number, firmId: number, photoId: number) {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  private async requirePhoto(userId: number, firmId: number, photoId: number) {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }
}
