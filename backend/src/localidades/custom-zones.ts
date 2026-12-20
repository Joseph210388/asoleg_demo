// ESQUELETO DEMO: firmas y dependencias reales; la lógica es privada.
/** Barrios/zonas curadas (Idealista las mantiene a mano; aquí solo ciudades con bufetes). */
export type CustomZoneSeed = {
  name: string;
  nameEn: string;
  municipio: string;
  provincia: string;
  comunidad: string;
  comunidadEn: string;
};

export const CUSTOM_ZONES: CustomZoneSeed[] = [
  {
    name: 'Chamartín',
    nameEn: 'Chamartín',
    municipio: 'Madrid',
    provincia: 'Madrid',
    comunidad: 'Comunidad de Madrid',
    comunidadEn: 'Community of Madrid',
  },
  {
    name: 'Salamanca',
    nameEn: 'Salamanca',
    municipio: 'Madrid',
    provincia: 'Madrid',
    comunidad: 'Comunidad de Madrid',
    comunidadEn: 'Community of Madrid',
  },
  {
    name: 'Retiro',
    nameEn: 'Retiro',
    municipio: 'Madrid',
    provincia: 'Madrid',
    comunidad: 'Comunidad de Madrid',
    comunidadEn: 'Community of Madrid',
  },
  {
    name: 'Chamberí',
    nameEn: 'Chamberí',
    municipio: 'Madrid',
    provincia: 'Madrid',
    comunidad: 'Comunidad de Madrid',
    comunidadEn: 'Community of Madrid',
  },
  {
    name: 'Arganzuela',
    nameEn: 'Arganzuela',
    municipio: 'Madrid',
    provincia: 'Madrid',
    comunidad: 'Comunidad de Madrid',
    comunidadEn: 'Community of Madrid',
  },
  {
    name: 'Montecerrero',
    nameEn: 'Montecerrero',
    municipio: 'Oviedo',
    provincia: 'Asturias',
    comunidad: 'Asturias',
    comunidadEn: 'Asturias',
  },
  {
    name: 'El Cristo',
    nameEn: 'El Cristo',
    municipio: 'Oviedo',
    provincia: 'Asturias',
    comunidad: 'Asturias',
    comunidadEn: 'Asturias',
  },
  {
    name: 'La Ería',
    nameEn: 'La Ería',
    municipio: 'Oviedo',
    provincia: 'Asturias',
    comunidad: 'Asturias',
    comunidadEn: 'Asturias',
  },
];
