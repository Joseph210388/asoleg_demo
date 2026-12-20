import type { PlanTier } from "@/features/planes/plan-tier";

/** Datos 100 % inventados: ningún despacho, abogado, teléfono ni correo existe. */
export type DemoLawyer = {
  id: number;
  nombre: string;
  /** Foto de /public/demo/lawyers (retratos de ejemplo) */
  fotoUrl: string;
  colegio: string;
  /** Ya enmascarado, como lo publica la API real */
  numColegiado: string;
  categoryIds: number[];
};

export type DemoFirm = {
  id: number;
  /** Código público que va al final de la ref de la ficha */
  code: string;
  nombre: string;
  tipo: "despacho";
  modalidad: "presencial" | "online" | "ambas";
  descripcion: { es: string; en: string };
  direccion: string;
  ciudad: string;
  provincia: string;
  latitud: number;
  longitud: number;
  verificado: boolean;
  verificadoAt: string | null;
  planTier: PlanTier | null;
  categoryIds: number[];
  telefono: string;
  emailContacto: string;
  webUrl: string;
  logoUrl: string;
  fotos: string[];
  lawyers: DemoLawyer[];
};

const COLEGIO = {
  madrid: "Ilustre Colegio de la Abogacía de Madrid",
  barcelona: "Ilustre Colegio de la Abogacía de Barcelona",
  valencia: "Ilustre Colegio de Abogados de Valencia",
  sevilla: "Ilustre Colegio de Abogados de Sevilla",
  malaga: "Ilustre Colegio de Abogados de Málaga",
  bizkaia: "Ilustre Colegio de la Abogacía de Bizkaia",
};

const lawyerPhoto = (file: string) => `/demo/lawyers/${file}.jpg`;
const firmPhoto = (file: string) => `/demo/firms/${file}.jpg`;

export const DEMO_FIRMS: DemoFirm[] = [
  {
    id: 1,
    code: "dm0001",
    nombre: "Aranda & Ríos Abogados",
    tipo: "despacho",
    modalidad: "ambas",
    descripcion: {
      es: "Despacho de ejemplo especializado en familia, herencias y derecho civil. Atendemos a particulares con un trato cercano y explicaciones claras. (Datos ficticios de la versión demo.)",
      en: "Sample firm specialised in family, inheritance and civil law. We work with individuals, with a friendly approach and clear explanations. (Fictitious data from the demo version.)",
    },
    direccion: "Calle de Ejemplo 12, 1.º B",
    ciudad: "Madrid",
    provincia: "Madrid",
    latitud: 40.4285,
    longitud: -3.6892,
    verificado: true,
    verificadoAt: "2026-03-12T10:00:00.000Z",
    planTier: "premium",
    categoryIds: [4, 10, 1],
    telefono: "+34 600 000 001",
    emailContacto: "contacto@aranda-rios.example",
    webUrl: "https://aranda-rios.example",
    logoUrl: firmPhoto("facade-01"),
    fotos: [firmPhoto("facade-01"), firmPhoto("reception-01"), firmPhoto("room-01")],
    lawyers: [
      { id: 1, nombre: "Lucía Aranda Ferrer", fotoUrl: lawyerPhoto("woman-01"), colegio: COLEGIO.madrid, numColegiado: "***101", categoryIds: [4, 10] },
      { id: 2, nombre: "Héctor Ríos Calleja", fotoUrl: lawyerPhoto("man-01"), colegio: COLEGIO.madrid, numColegiado: "***102", categoryIds: [1, 10] },
    ],
  },
  {
    id: 2,
    code: "dm0002",
    nombre: "Lexton Legal & Tax",
    tipo: "despacho",
    modalidad: "ambas",
    descripcion: {
      es: "Firma de ejemplo para empresas: derecho mercantil, laboral y fiscal. Equipo multidisciplinar con atención en español e inglés. (Datos ficticios de la versión demo.)",
      en: "Sample business-oriented firm: commercial, employment and tax law. Multidisciplinary team serving clients in Spanish and English. (Fictitious data from the demo version.)",
    },
    direccion: "Paseo de Muestra 45, planta 6",
    ciudad: "Madrid",
    provincia: "Madrid",
    latitud: 40.4503,
    longitud: -3.6935,
    verificado: true,
    verificadoAt: "2026-02-02T09:30:00.000Z",
    planTier: "enterprise",
    categoryIds: [5, 3, 8],
    telefono: "+34 600 000 002",
    emailContacto: "hola@lexton.example",
    webUrl: "https://lexton.example",
    logoUrl: firmPhoto("facade-02"),
    fotos: [firmPhoto("facade-02"), firmPhoto("library-01"), firmPhoto("room-02")],
    lawyers: [
      { id: 3, nombre: "Íñigo Salvatierra Pons", fotoUrl: lawyerPhoto("man-02"), colegio: COLEGIO.madrid, numColegiado: "***203", categoryIds: [5, 8] },
      { id: 4, nombre: "Paula Ordóñez Vega", fotoUrl: lawyerPhoto("woman-02"), colegio: COLEGIO.madrid, numColegiado: "***204", categoryIds: [3, 5] },
    ],
  },
  {
    id: 3,
    code: "dm0003",
    nombre: "Mas i Vidal Advocats",
    tipo: "despacho",
    modalidad: "presencial",
    descripcion: {
      es: "Despacho de ejemplo en Barcelona con experiencia en derecho inmobiliario y arrendamientos. Atención en castellano y catalán. (Datos ficticios de la versión demo.)",
      en: "Sample Barcelona firm with experience in real estate and tenancy law. Service in Spanish and Catalan. (Fictitious data from the demo version.)",
    },
    direccion: "Carrer d'Exemple 8, 2n 1a",
    ciudad: "Barcelona",
    provincia: "Barcelona",
    latitud: 41.3951,
    longitud: 2.1619,
    verificado: true,
    verificadoAt: "2026-04-20T12:15:00.000Z",
    planTier: "profesional",
    categoryIds: [6, 1],
    telefono: "+34 600 000 003",
    emailContacto: "info@masvidal.example",
    webUrl: "https://masvidal.example",
    logoUrl: firmPhoto("facade-03"),
    fotos: [firmPhoto("facade-03"), firmPhoto("reception-02"), firmPhoto("justice-01")],
    lawyers: [
      { id: 5, nombre: "Jordi Mas Casals", fotoUrl: lawyerPhoto("man-03"), colegio: COLEGIO.barcelona, numColegiado: "***305", categoryIds: [6] },
      { id: 6, nombre: "Núria Vidal Roca", fotoUrl: lawyerPhoto("woman-03"), colegio: COLEGIO.barcelona, numColegiado: "***306", categoryIds: [1, 6] },
    ],
  },
  {
    id: 4,
    code: "dm0004",
    nombre: "Costa Serra Penalistas",
    tipo: "despacho",
    modalidad: "ambas",
    descripcion: {
      es: "Penalistas de ejemplo con guardia 24 horas y atención online. Defensa penal, tráfico y protección de datos. (Datos ficticios de la versión demo.)",
      en: "Sample criminal-defence firm with 24-hour duty service and online support. Criminal, traffic and data protection law. (Fictitious data from the demo version.)",
    },
    direccion: "Avinguda de Prova 120, 3r",
    ciudad: "Barcelona",
    provincia: "Barcelona",
    latitud: 41.3874,
    longitud: 2.1686,
    verificado: true,
    verificadoAt: "2026-01-15T08:45:00.000Z",
    planTier: "premium",
    categoryIds: [2, 12, 14],
    telefono: "+34 600 000 004",
    emailContacto: "defensa@costaserra.example",
    webUrl: "https://costaserra.example",
    logoUrl: firmPhoto("facade-04"),
    fotos: [firmPhoto("facade-04"), firmPhoto("justice-02"), firmPhoto("library-02")],
    lawyers: [
      { id: 7, nombre: "Marc Costa Ribas", fotoUrl: lawyerPhoto("man-04"), colegio: COLEGIO.barcelona, numColegiado: "***407", categoryIds: [2, 12] },
      { id: 8, nombre: "Clàudia Serra Puig", fotoUrl: lawyerPhoto("woman-04"), colegio: COLEGIO.barcelona, numColegiado: "***408", categoryIds: [2, 14] },
    ],
  },
  {
    id: 5,
    code: "dm0005",
    nombre: "Garrido Climent Abogados",
    tipo: "despacho",
    modalidad: "presencial",
    descripcion: {
      es: "Despacho de ejemplo en Valencia: reclamaciones bancarias, derecho civil y extranjería. (Datos ficticios de la versión demo.)",
      en: "Sample Valencia firm: banking claims, civil law and immigration. (Fictitious data from the demo version.)",
    },
    direccion: "Calle de la Demostración 7, bajo",
    ciudad: "Valencia",
    provincia: "Valencia",
    latitud: 39.4699,
    longitud: -0.3763,
    verificado: false,
    verificadoAt: null,
    planTier: null,
    categoryIds: [13, 1, 7],
    telefono: "+34 600 000 005",
    emailContacto: "contacto@garridocliment.example",
    webUrl: "https://garridocliment.example",
    logoUrl: firmPhoto("facade-05"),
    fotos: [firmPhoto("facade-05"), firmPhoto("reception-03")],
    lawyers: [
      { id: 9, nombre: "Vicente Garrido Mora", fotoUrl: lawyerPhoto("man-05"), colegio: COLEGIO.valencia, numColegiado: "***509", categoryIds: [13, 1] },
      { id: 10, nombre: "Amparo Climent Sanz", fotoUrl: lawyerPhoto("woman-05"), colegio: COLEGIO.valencia, numColegiado: "***510", categoryIds: [7] },
    ],
  },
  {
    id: 6,
    code: "dm0006",
    nombre: "Montero Albarrán Abogados",
    tipo: "despacho",
    modalidad: "ambas",
    descripcion: {
      es: "Despacho de ejemplo en Sevilla con tradición en derecho laboral y administrativo. (Datos ficticios de la versión demo.)",
      en: "Sample Seville firm with a long record in employment and administrative law. (Fictitious data from the demo version.)",
    },
    direccion: "Plaza del Ejemplo 3, 2.º",
    ciudad: "Sevilla",
    provincia: "Sevilla",
    latitud: 37.3891,
    longitud: -5.9845,
    verificado: true,
    verificadoAt: "2026-05-05T11:00:00.000Z",
    planTier: "profesional",
    categoryIds: [3, 9],
    telefono: "+34 600 000 006",
    emailContacto: "despacho@monteroalbarran.example",
    webUrl: "https://monteroalbarran.example",
    logoUrl: firmPhoto("justice-03"),
    fotos: [firmPhoto("justice-03"), firmPhoto("room-03"), firmPhoto("library-03")],
    lawyers: [
      { id: 11, nombre: "Rafael Montero Gil", fotoUrl: lawyerPhoto("man-06"), colegio: COLEGIO.sevilla, numColegiado: "***611", categoryIds: [3] },
      { id: 12, nombre: "Carmen Albarrán Lara", fotoUrl: lawyerPhoto("woman-06"), colegio: COLEGIO.sevilla, numColegiado: "***612", categoryIds: [9, 3] },
    ],
  },
  {
    id: 7,
    code: "dm0007",
    nombre: "Etxeberria Legal",
    tipo: "despacho",
    modalidad: "ambas",
    descripcion: {
      es: "Firma de ejemplo en Bilbao centrada en propiedad intelectual, mercantil y protección de datos para empresas tecnológicas. (Datos ficticios de la versión demo.)",
      en: "Sample Bilbao firm focused on intellectual property, commercial and data protection law for tech companies. (Fictitious data from the demo version.)",
    },
    direccion: "Gran Vía de Prueba 22, 4.º",
    ciudad: "Bilbao",
    provincia: "Bizkaia",
    latitud: 43.2630,
    longitud: -2.9350,
    verificado: true,
    verificadoAt: "2026-03-30T16:20:00.000Z",
    planTier: "premium",
    categoryIds: [11, 5, 14],
    telefono: "+34 600 000 007",
    emailContacto: "legal@etxeberria.example",
    webUrl: "https://etxeberria.example",
    logoUrl: firmPhoto("library-04"),
    fotos: [firmPhoto("library-04"), firmPhoto("reception-04"), firmPhoto("room-01")],
    lawyers: [
      { id: 13, nombre: "Aitor Etxeberria Goñi", fotoUrl: lawyerPhoto("man-07"), colegio: COLEGIO.bizkaia, numColegiado: "***713", categoryIds: [11, 5] },
      { id: 14, nombre: "Maite Zubiría Arana", fotoUrl: lawyerPhoto("woman-07"), colegio: COLEGIO.bizkaia, numColegiado: "***714", categoryIds: [14, 11] },
    ],
  },
  {
    id: 8,
    code: "dm0008",
    nombre: "Solana & Pardo Abogados",
    tipo: "despacho",
    modalidad: "presencial",
    descripcion: {
      es: "Despacho de ejemplo en la Costa del Sol: compraventas, herencias de extranjeros y derecho inmobiliario. (Datos ficticios de la versión demo.)",
      en: "Sample Costa del Sol firm: property purchases, estates of foreign residents and real estate law. (Fictitious data from the demo version.)",
    },
    direccion: "Avenida de la Muestra 18, local 2",
    ciudad: "Málaga",
    provincia: "Málaga",
    latitud: 36.7213,
    longitud: -4.4214,
    verificado: false,
    verificadoAt: null,
    planTier: null,
    categoryIds: [6, 10, 7],
    telefono: "+34 600 000 008",
    emailContacto: "info@solanapardo.example",
    webUrl: "https://solanapardo.example",
    logoUrl: firmPhoto("reception-05"),
    fotos: [firmPhoto("reception-05"), firmPhoto("justice-04")],
    lawyers: [
      { id: 15, nombre: "Sergio Solana Prieto", fotoUrl: lawyerPhoto("man-08"), colegio: COLEGIO.malaga, numColegiado: "***815", categoryIds: [6, 10] },
    ],
  },
];
