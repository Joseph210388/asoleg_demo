import { Equals } from 'class-validator';

export class ApproveSolicitudProfesionalDto {
  /** El censo dice que el abogado existe; el admin confirma además que es quien ha escrito. */
  @Equals(true, {
    message: 'Confirma la identidad del abogado antes de aprobar',
  })
  identidadConfirmada!: boolean;
}
