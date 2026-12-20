// ESQUELETO DEMO: firmas y dependencias reales; la lógica es privada.
import { registerAs } from '@nestjs/config';
import type { TypeOrmModuleOptions } from '@nestjs/typeorm';

/**
 * Variables soportadas: prefijo `DB_*` (como en .env.example) o `DATABASE_*` por compatibilidad.
 * La contraseña debe ser string; si falta, pg falla con "client password must be a string" en SCRAM.
 */
export default registerAs('database', (): TypeOrmModuleOptions => ({
  type: 'postgres',
  host: process.env.DB_HOST ?? process.env.DATABASE_HOST ?? 'localhost',
  port: parseInt(
    process.env.DB_PORT ?? process.env.DATABASE_PORT ?? '5432',
    10,
  ),
  username:
    process.env.DB_USERNAME ?? process.env.DATABASE_USERNAME ?? 'postgres',
  password: String(
    process.env.DB_PASSWORD ?? process.env.DATABASE_PASSWORD ?? '',
  ),
  database: process.env.DB_DATABASE ?? process.env.DATABASE_NAME ?? 'asoleg',
  // Bases gestionadas (Neon, Supabase...) solo aceptan conexiones cifradas: se activa con DB_SSL=true
  ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: true } : false,
  // El esquema ya existe (db_asoleg/schema.sql); no modificar tablas automáticamente
  synchronize: false,
  autoLoadEntities: true,
  logging: false,
}));
