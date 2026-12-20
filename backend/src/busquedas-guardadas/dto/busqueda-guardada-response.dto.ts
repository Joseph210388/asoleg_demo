/** Forma pública de una búsqueda guardada (la que consume el frontend). */
export type BusquedaGuardadaResponseDto = {
  id: number;
  ubicacion: string;
  categoriaId: number | null;
  categoriaLabel: string | null;
  createdAt: string;
};
