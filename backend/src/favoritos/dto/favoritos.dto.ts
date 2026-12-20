import { ArrayMaxSize, IsArray, IsInt, Min } from 'class-validator';

export class AddFavoritoDto {
  @IsInt()
  @Min(1)
  bufeteId!: number;
}

/** Favoritos guardados en el navegador antes de tener cuenta o de la versión anterior. */
export class ImportFavoritosDto {
  @IsArray()
  @ArrayMaxSize(100)
  @IsInt({ each: true })
  @Min(1, { each: true })
  bufeteIds!: number[];
}
