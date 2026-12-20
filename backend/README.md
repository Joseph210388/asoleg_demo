# Asoleg · Backend (esqueleto de demostración)

Este directorio muestra la **arquitectura** del backend de Asoleg (directorio de abogados). Es un
**esqueleto**: módulos, controladores, rutas, DTOs con validaciones, entidades TypeORM, guards y
decoradores están tal cual, pero los servicios, repositorios, guards, cifrado, correo y demás lógica
de negocio lanzan `NotImplementedException` ("Lógica privada: disponible solo en la versión completa").
No incluye base de datos, datos ni secretos. Compila, pero no arranca con funcionalidad real.

## Stack

| Tecnología | Versión |
| --- | --- |
| NestJS (common/core/platform-express) | 11.2.14 |
| TypeORM + @nestjs/typeorm | 0.3.31 / 11.0.3 |
| PostgreSQL (driver `pg`) | 8.23.1 |
| class-validator / class-transformer | 0.15.1 / 0.5.1 |
| @nestjs/throttler | 6.8.0 |
| bcrypt | 6.0.0 |
| nodemailer | 9.1.1 |
| sharp | 0.35.6 |
| TypeScript | 5.9.3 |
| Gestor de paquetes | pnpm |

## Módulos y rutas base de los controladores

| Módulo | Controlador | Ruta base |
| --- | --- | --- |
| `app.controller.ts` | `app.controller.ts` | `/` |
| `abogados` | `abogados.controller.ts` | `/abogados` |
| `analytics` | `analytics.controller.ts` | `/analytics/dashboard` |
| `auth` | `auth.controller.ts` | `/auth` |
| `bufetes` | `bufetes.controller.ts` | `/bufetes` |
| `busquedas-guardadas` | `busquedas-guardadas.controller.ts` | `/busquedas-guardadas` |
| `categorias` | `categorias.controller.ts` | `/categorias` |
| `chat` | `chat.controller.ts` | `/mensajes` |
| `chat` | `team-chat.controller.ts` | `/profesional/equipo-chat` |
| `clientes` | `clientes.controller.ts` | `/clientes` |
| `configuracion` | `configuracion.controller.ts` | `/configuracion` |
| `favoritos` | `favoritos.controller.ts` | `/favoritos` |
| `health` | `health.controller.ts` | `/health` |
| `localidades` | `localidades.controller.ts` | `/locations, /localidades` |
| `media` | `media.controller.ts` | `/media` |
| `notificaciones` | `notificaciones.controller.ts` | `/notificaciones` |
| `planes` | `planes-publicos.controller.ts` | `/public/planes` |
| `planes` | `planes.controller.ts` | `/planes` |
| `profesional` | `profesional.controller.ts` | `/profesional` |
| `rangos` | `rangos.controller.ts` | `/rangos` |
| `reviews` | `reviews.controller.ts` | `/reviews` |
| `roles` | `roles.controller.ts` | `/roles` |
| `solicitudes-profesional` | `solicitudes-profesional.controller.ts` | `/public/colegios-abogados` |
| `suscripciones` | `billing.controller.ts` | `/cobros` |
| `users` | `users.controller.ts` | `/users` |
| `verificaciones` | `verificaciones.controller.ts` | `/verificaciones` |

Módulos (carpetas con `*.module.ts`): `abogados`, `admins`, `analytics`, `auth`, `bufetes`, `busquedas-guardadas`, `categorias`, `chat`, `clientes`, `configuracion`, `database`, `favoritos`, `health`, `localidades`, `mail`, `media`, `notificaciones`, `planes`, `profesional`, `rangos`, `reviews`, `roles`, `shared`, `solicitudes-profesional`, `suscripciones`, `users`, `verificaciones`.

## Qué contiene y qué no

- Conservado: `*.module.ts`, `*.controller.ts`, `dto/`, `entities/`, `main.ts`, `app.module.ts`, decoradores y tipos.
- Esqueleto (firmas sin lógica): servicios, repositorios, guards, schedulers, utilidades compartidas, correo, media, configuración de seguridad.
- Eliminado: implementación del cifrado AES, SQL de negocio del chat, datos de localidades, scripts y tests (cifrado de mensajes y firma JWT quedan solo como firmas).

## Uso

```bash
pnpm install
pnpm build   # comprueba que el esqueleto compila
```

Copia `.env.example` a `.env` solo con fines de referencia: todos los valores son marcadores.
