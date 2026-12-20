# ASOLEG · frontend (versión demo)

Interfaz de ASOLEG, un directorio de abogados, **sin backend ni base de datos**. Todos los datos son ficticios.

## Arrancar

```bash
pnpm install
pnpm dev        # http://localhost:3000
```

Producción local: `pnpm build && pnpm start`. Tests y lint: `pnpm test`, `pnpm lint`.

Requisitos: Node 20+ y pnpm. No hace falta `.env`.

## Qué está simulado

- **API**: `src/app/api/[...path]/route.ts` es un Route Handler que sustituye al backend. Reparte los datos de `src/demo/` (despachos, abogados, categorías, planes, ubicaciones).
- **Endpoints simulados** (solo lectura): `/categorias`, `/bufetes/map`, `/bufetes/:ref/detail`, `/bufetes/:ref/recomendados`, `/bufetes/:ref/visita`, `/public/planes`, `/public/colegios-abogados`, `/locations/*`, `/mensajes/despacho/:ref`.
- **Acceso y registro desactivados**: las pantallas de login (cliente, profesional, admin) y de registro se ven completas, pero al enviarlas responden `403` con «Versión demo: el acceso y el registro están desactivados». Las rutas protegidas (`/cliente/*`, `/profesional/*`, `/admin/*`) redirigen al login.
- Cualquier otro endpoint devuelve un `404` JSON limpio.

## Dónde mirar

| Ruta | Contenido |
| --- | --- |
| `src/demo/data/` | Datos de ejemplo (despachos, categorías, planes, ubicaciones) |
| `src/demo/handlers/` | Un handler por grupo de endpoints |
| `src/demo/router.ts` | Tabla de rutas del API simulado |
| `src/features/demo/DemoBadge.tsx` | Pastilla «Versión demo · datos ficticios» |

Las fotos de `public/demo/` son imágenes de ejemplo; los nombres, teléfonos y correos (`*.example`) son inventados.

Licencia: ver `../LICENSE`.
