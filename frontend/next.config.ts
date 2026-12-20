import type { NextConfig } from "next";
import path from "node:path";
import { fileURLToPath } from "node:url";

const frontendRoot = path.dirname(fileURLToPath(import.meta.url));

const isDev = process.env.NODE_ENV !== "production";

/**
 * Content-Security-Policy. Next inyecta scripts en línea para hidratar, por eso 'unsafe-inline'
 * en script-src (un CSP con nonces exigiría renderizado dinámico en todas las páginas). En
 * desarrollo hacen falta además eval y el websocket del recarga en caliente.
 * En la demo no hay backend externo: el API simulado es el propio origen ('self').
 */
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://tile.openstreetmap.org https://*.tile.openstreetmap.org https://res.cloudinary.com https://lh3.googleusercontent.com",
  "font-src 'self' data:",
  `connect-src 'self' https://nominatim.openstreetmap.org${isDev ? " ws://localhost:* ws://127.0.0.1:*" : ""}`,
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // La geolocalización se usa en el buscador («cerca de mí»); el resto de sensores, fuera
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(self)" },
  // HSTS solo en producción: en local (http) el navegador lo ignoraría y ensuciaría la caché de HSTS
  ...(isDev ? [] : [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" }]),
];

const nextConfig: NextConfig = {
  // Evita que Turbopack resuelva módulos desde una carpeta superior (caché/chunks rotos en dev)
  turbopack: {
    root: frontendRoot,
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
        pathname: "/aida-public/**",
      },
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: "/deqzz76ni/image/upload/**",
      },
    ],
  },
  // Next anuncia «X-Powered-By: Next.js» por defecto
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  // Sin rewrites: /api/* lo sirve el Route Handler de src/app/api/[...path] (API simulado de la demo)
};

export default nextConfig;
