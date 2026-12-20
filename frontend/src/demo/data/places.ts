/**
 * Catálogo mínimo de ubicaciones de España para la demo: comunidades, las 52 provincias
 * (con las coordenadas de su capital) y algunos municipios extra. Es lo que el buscador
 * necesita para autocompletar, sin cargar el catálogo completo del INE.
 */
export type DemoCommunity = { es: string; en: string };

const COMMUNITIES = {
  and: { es: "Andalucía", en: "Andalusia" },
  ara: { es: "Aragón", en: "Aragon" },
  ast: { es: "Asturias", en: "Asturias" },
  bal: { es: "Illes Balears", en: "Balearic Islands" },
  can: { es: "Canarias", en: "Canary Islands" },
  cnt: { es: "Cantabria", en: "Cantabria" },
  clm: { es: "Castilla-La Mancha", en: "Castilla-La Mancha" },
  cyl: { es: "Castilla y León", en: "Castile and León" },
  cat: { es: "Cataluña", en: "Catalonia" },
  val: { es: "Comunitat Valenciana", en: "Valencian Community" },
  ext: { es: "Extremadura", en: "Extremadura" },
  gal: { es: "Galicia", en: "Galicia" },
  rio: { es: "La Rioja", en: "La Rioja" },
  mad: { es: "Comunidad de Madrid", en: "Community of Madrid" },
  mur: { es: "Región de Murcia", en: "Region of Murcia" },
  nav: { es: "Navarra", en: "Navarre" },
  pv: { es: "País Vasco", en: "Basque Country" },
  ceu: { es: "Ceuta", en: "Ceuta" },
  mel: { es: "Melilla", en: "Melilla" },
} satisfies Record<string, DemoCommunity>;

type CommunityKey = keyof typeof COMMUNITIES;

export type DemoProvince = {
  name: string;
  nameEn: string;
  community: DemoCommunity;
  /** Municipio capital y su posición */
  capital: string;
  lat: number;
  lng: number;
};

// [provincia, nombre en inglés ("" = igual), comunidad, capital, lat, lng]
const PROVINCE_ROWS: [string, string, CommunityKey, string, number, number][] = [
  ["Álava", "Araba", "pv", "Vitoria-Gasteiz", 42.85, -2.67],
  ["Albacete", "", "clm", "Albacete", 38.99, -1.86],
  ["Alicante", "", "val", "Alicante", 38.35, -0.48],
  ["Almería", "", "and", "Almería", 36.84, -2.46],
  ["Asturias", "", "ast", "Oviedo", 43.36, -5.85],
  ["Ávila", "", "cyl", "Ávila", 40.66, -4.7],
  ["Badajoz", "", "ext", "Badajoz", 38.88, -6.97],
  ["Illes Balears", "Balearic Islands", "bal", "Palma", 39.57, 2.65],
  ["Barcelona", "", "cat", "Barcelona", 41.39, 2.17],
  ["Bizkaia", "Biscay", "pv", "Bilbao", 43.26, -2.93],
  ["Burgos", "", "cyl", "Burgos", 42.34, -3.7],
  ["Cáceres", "", "ext", "Cáceres", 39.47, -6.37],
  ["Cádiz", "", "and", "Cádiz", 36.53, -6.29],
  ["Cantabria", "", "cnt", "Santander", 43.46, -3.81],
  ["Castellón", "", "val", "Castellón de la Plana", 39.99, -0.04],
  ["Ciudad Real", "", "clm", "Ciudad Real", 38.99, -3.93],
  ["Córdoba", "", "and", "Córdoba", 37.89, -4.78],
  ["A Coruña", "", "gal", "A Coruña", 43.37, -8.4],
  ["Cuenca", "", "clm", "Cuenca", 40.07, -2.14],
  ["Gipuzkoa", "", "pv", "San Sebastián", 43.32, -1.98],
  ["Girona", "", "cat", "Girona", 41.98, 2.82],
  ["Granada", "", "and", "Granada", 37.18, -3.6],
  ["Guadalajara", "", "clm", "Guadalajara", 40.63, -3.17],
  ["Huelva", "", "and", "Huelva", 37.26, -6.95],
  ["Huesca", "", "ara", "Huesca", 42.14, -0.41],
  ["Jaén", "", "and", "Jaén", 37.78, -3.79],
  ["León", "", "cyl", "León", 42.6, -5.57],
  ["Lleida", "", "cat", "Lleida", 41.62, 0.62],
  ["Lugo", "", "gal", "Lugo", 43.01, -7.56],
  ["Madrid", "", "mad", "Madrid", 40.42, -3.7],
  ["Málaga", "", "and", "Málaga", 36.72, -4.42],
  ["Murcia", "", "mur", "Murcia", 37.99, -1.13],
  ["Navarra", "Navarre", "nav", "Pamplona", 42.82, -1.64],
  ["Ourense", "", "gal", "Ourense", 42.34, -7.86],
  ["Palencia", "", "cyl", "Palencia", 42.01, -4.53],
  ["Las Palmas", "", "can", "Las Palmas de Gran Canaria", 28.12, -15.43],
  ["Pontevedra", "", "gal", "Pontevedra", 42.43, -8.64],
  ["La Rioja", "", "rio", "Logroño", 42.47, -2.45],
  ["Salamanca", "", "cyl", "Salamanca", 40.97, -5.66],
  ["Santa Cruz de Tenerife", "", "can", "Santa Cruz de Tenerife", 28.47, -16.25],
  ["Segovia", "", "cyl", "Segovia", 40.95, -4.12],
  ["Sevilla", "Seville", "and", "Sevilla", 37.39, -5.98],
  ["Soria", "", "cyl", "Soria", 41.76, -2.46],
  ["Tarragona", "", "cat", "Tarragona", 41.12, 1.25],
  ["Teruel", "", "ara", "Teruel", 40.34, -1.11],
  ["Toledo", "", "clm", "Toledo", 39.86, -4.02],
  ["Valencia", "", "val", "Valencia", 39.47, -0.38],
  ["Valladolid", "", "cyl", "Valladolid", 41.65, -4.72],
  ["Zamora", "", "cyl", "Zamora", 41.5, -5.74],
  ["Zaragoza", "", "ara", "Zaragoza", 41.65, -0.88],
  ["Ceuta", "", "ceu", "Ceuta", 35.89, -5.32],
  ["Melilla", "", "mel", "Melilla", 35.29, -2.94],
];

export const DEMO_PROVINCES: DemoProvince[] = PROVINCE_ROWS.map(([name, nameEn, community, capital, lat, lng]) => ({
  name,
  nameEn: nameEn || name,
  community: COMMUNITIES[community],
  capital,
  lat,
  lng,
}));

export const DEMO_COMMUNITIES: DemoCommunity[] = Object.values(COMMUNITIES);

export type DemoTown = { name: string; province: string; lat: number; lng: number };

/** Municipios que no son capital, para que el desplegable de «población» tenga algo más que elegir. */
export const DEMO_EXTRA_TOWNS: DemoTown[] = [
  { name: "Getafe", province: "Madrid", lat: 40.31, lng: -3.73 },
  { name: "Alcalá de Henares", province: "Madrid", lat: 40.48, lng: -3.36 },
  { name: "Sabadell", province: "Barcelona", lat: 41.55, lng: 2.1 },
  { name: "Badalona", province: "Barcelona", lat: 41.45, lng: 2.25 },
  { name: "L'Hospitalet de Llobregat", province: "Barcelona", lat: 41.36, lng: 2.1 },
  { name: "Gandia", province: "Valencia", lat: 38.97, lng: -0.18 },
  { name: "Torrent", province: "Valencia", lat: 39.44, lng: -0.47 },
  { name: "Dos Hermanas", province: "Sevilla", lat: 37.28, lng: -5.92 },
  { name: "Getxo", province: "Bizkaia", lat: 43.36, lng: -3.01 },
  { name: "Marbella", province: "Málaga", lat: 36.51, lng: -4.89 },
  { name: "Fuengirola", province: "Málaga", lat: 36.54, lng: -4.62 },
];
