# ASOLEG · Demo

Directorio de abogados y despachos en España: búsqueda con mapa, fichas públicas, planes de suscripción, chat cliente-abogado y tres paneles (cliente, abogado y administrador).

> **Esta es una versión de demostración.** Muestra la interfaz, la arquitectura y el modelo de datos del proyecto. El código completo (lógica de negocio, base de datos y datos reales) está en un repositorio privado. Todos los datos de la demo son **ficticios**.

## Qué incluye y qué no

| Parte | En esta demo | No incluido |
|---|---|---|
| **Frontend** (`frontend/`) | Interfaz completa: páginas públicas, pantallas de acceso y registro, componentes y estilos. Funciona **sin backend** con una API simulada. | Sesiones reales: el login y el registro están desactivados. |
| **Backend** (`backend/`) | Esqueleto NestJS: módulos, controllers, rutas, DTOs con validaciones y entidades. Compila. | La lógica de los servicios (autenticación, cifrado del chat, pagos, permisos, correo). |
| **Base de datos** | Este README: diagramas, tablas y relaciones. | Scripts SQL, datos y copias de seguridad. |

## Capturas

| Portada | Búsqueda con mapa |
|---|---|
| ![Portada](docs/screenshots/02-home.png) | ![Búsqueda con mapa](docs/screenshots/03-search-map-madrid.png) |

| Ficha de despacho | Planes |
|---|---|
| ![Ficha de despacho](docs/screenshots/04-firm-profile.png) | ![Planes](docs/screenshots/05-plans.png) |

| Landing para abogados | Búsqueda en móvil |
|---|---|
| ![Para abogados](docs/screenshots/06-for-lawyers.png) | ![Búsqueda en móvil](docs/screenshots/07-search-mobile.png) |

Paneles privados (solo en capturas, porque el acceso está desactivado en la demo):

| Panel del abogado | Dashboard del administrador |
|---|---|
| ![Panel del abogado](docs/screenshots/13-lawyer-dashboard.png) | ![Dashboard del administrador](docs/screenshots/18-admin-dashboard.png) |

| Admin · Abogados | Admin · Configuración |
|---|---|
| ![Admin abogados](docs/screenshots/19-admin-abogados.png) | ![Admin configuración](docs/screenshots/29-admin-configuracion.png) |

## Tecnologías y versiones

| Capa | Tecnología | Versión |
|---|---|---|
| Frontend | Next.js (App Router) | 16.4.6 |
| | React | 19.2.4 |
| | TypeScript | 5.9 |
| | Tailwind CSS | 4.3 |
| | Radix UI (`radix-ui`) | 1.6.7 |
| | Framer Motion | 12.40 |
| | Recharts (gráficas del dashboard) | 3.8 |
| | Leaflet + react-leaflet (mapa) | 1.9.4 + 5.0 |
| | Sonner (avisos) · Lucide (iconos) | 2.0 · 1.26 |
| | Vitest + jsdom (tests) | 5.1 + 31.1 |
| Backend | NestJS | 11.2 |
| | TypeORM + `pg` | 0.3.31 + 8.23 |
| | class-validator · class-transformer | 0.15 · 0.5 |
| | `@nestjs/throttler` (límite de peticiones) | 6.8 |
| | bcrypt · nodemailer · sharp | 6.0 · 9.1 · 0.35 |
| Base de datos | PostgreSQL | 18 |
| Herramientas | pnpm, ESLint 9, Prettier 3, Jest 30 | |

## Arquitectura

```mermaid
flowchart LR
    U[Navegador] --> F[Next.js<br/>frontend]
    F -->|/api/*| B[NestJS<br/>backend REST]
    B --> D[(PostgreSQL)]
    B --> M[SMTP<br/>correo]
    F -->|teselas| O[OpenStreetMap]
```

En esta demo, el bloque `/api/*` lo responde el propio frontend con datos de ejemplo (`frontend/src/demo/`), por eso no hace falta backend ni base de datos.

**Decisiones de diseño que se pueden ver en el código:**

- Tres portales separados (cliente, abogado, admin) con un **único rol por cuenta**.
- Autenticación con JWT, guards y decoradores de roles (`@Roles`).
- Validación estricta de entradas con DTOs (`whitelist` y `forbidNonWhitelisted`).
- Mensajes del chat **cifrados en la aplicación** (AES-256-GCM) antes de llegar a la base de datos.
- Borrado lógico (`is_deleted`) y direcciones públicas con código opaco (`public_code`).
- Plan y límites congelados al contratar, para que cambiar un plan no altere lo que ya paga una cuenta.
- Interfaz bilingüe (español e inglés) y *mobile first*.

## Estructura del repositorio

```text
asoleg_demo/
├── README.md
├── LICENSE
├── CHANGE.md
├── docs/
│   ├── screenshots/           capturas de la aplicación
│   └── database/              diagramas ER (.mmd y .png)
├── frontend/                  Next.js (funciona solo, sin backend)
│   └── src/
│       ├── app/               rutas (App Router) + api/[...path] simulada
│       ├── components/        componentes reutilizables (ui, auth, motion)
│       ├── features/          lógica y pantallas por dominio
│       ├── demo/              datos y handlers de la API simulada
│       ├── i18n/              diccionarios es/en
│       ├── models/            tipos del dominio
│       └── lib/               utilidades
└── backend/                   NestJS (esqueleto sin lógica de negocio)
    └── src/
        ├── <módulo>/          module, controller, dto/, entities/
        ├── shared/            guards, decoradores, tipos
        └── config/            configuración
```

### Páginas del frontend

| Zona | Rutas |
|---|---|
| Públicas | `/`, `/busqueda`, `/despacho/[ref]`, `/planes`, `/eres-abogado`, `/sobre-nosotros`, `/soporte`, `/preguntas-frecuentes`, `/privacidad`, `/terminos`, `/cookies` |
| Cliente | `/cliente` (acceso), `/cliente/registro`, `/cliente/favoritos`, `/cliente/mensajes`, `/cliente/perfil` |
| Abogado | `/profesional` (acceso), `/profesional/registro`, `/profesional/activar`, `/profesional/dashboard`, `/profesional/despacho`, `/profesional/mensajes`, `/profesional/configuracion`, `/profesional/pago`, `/profesional/cancelar-plan` |
| Admin | `/admin` (acceso), `/admin/dashboard`, `/abogados`, `/bufetes`, `/clientes`, `/solicitudes`, `/verificaciones`, `/planes`, `/cobros`, `/reviews`, `/analytics`, `/roles`, `/configuracion` |

Las rutas de cliente, abogado y admin (salvo el acceso y el registro) exigen sesión y redirigen al login.

### Módulos del backend

| Módulo | Ruta base | Responsabilidad |
|---|---|---|
| `auth` | `/auth` | Acceso, registro, sesión y cuenta |
| `users`, `roles`, `rangos` | `/users`, `/roles`, `/rangos` | Usuarios, roles y cargos |
| `clientes` | `/clientes` | Perfiles de cliente |
| `abogados` | `/abogados` | Perfiles de abogado (admin) |
| `profesional` | `/profesional` | Panel del abogado: despachos, equipo, invitaciones |
| `solicitudes-profesional` | `/public/colegios-abogados` | Altas de abogados pendientes de aprobación |
| `bufetes` | `/bufetes` | Directorio, mapa y fichas públicas |
| `categorias` | `/categorias` | Especialidades jurídicas (es/en) |
| `localidades` | `/locations`, `/localidades` | Comunidades, provincias y municipios |
| `favoritos`, `busquedas-guardadas` | `/favoritos`, `/busquedas-guardadas` | Favoritos y búsquedas guardadas |
| `reviews` | `/reviews` | Opiniones y moderación |
| `chat` | `/mensajes`, `/profesional/equipo-chat` | Chat cliente-abogado y entre abogados (cifrado) |
| `planes`, `suscripciones` | `/planes`, `/public/planes`, `/cobros` | Planes, suscripciones y cobros |
| `verificaciones` | `/verificaciones` | Verificación de colegiados y despachos |
| `notificaciones` | `/notificaciones` | Avisos del administrador |
| `analytics` | `/analytics/dashboard` | Métricas del dashboard |
| `configuracion`, `mail` | `/configuracion` | SMTP y plantillas de correo |
| `media` | `/media` | Fotos y logos |
| `health` | `/health` | Estado del servicio |
| `shared`, `config`, `database` | — | Guards, decoradores, configuración y conexión |

## Base de datos

PostgreSQL 18. **39 tablas y 1 vista** (`organization_plans`). Cada diagrama está en [Mermaid](https://mermaid.js.org/) (se dibuja aquí mismo en GitHub) y también como imagen PNG en [`docs/database/`](docs/database/) por si el visor no lo renderiza.

Convenciones: `PK` clave primaria, `FK` clave foránea, `UK` única. Casi todas las tablas usan borrado lógico con `is_deleted`. Los diagramas muestran las columnas más relevantes, no todas.

### 1. Cuentas y acceso

Una cuenta (`users`) tiene un único rol activo y un perfil según su tipo. [Ver PNG](docs/database/01-accounts.png)

```mermaid
erDiagram
    languages ||--o{ users : "idioma preferido"
    users ||--o| clients : "perfil cliente"
    users ||--o| admins : "perfil admin"
    users ||--o| lawyers : "perfil abogado"
    users ||--o{ user_roles : "tiene"
    roles ||--o{ user_roles : "asignado en"

    languages {
        int id PK
        varchar code
        varchar name
    }
    users {
        int id PK
        varchar email UK "unico sin distinguir mayusculas"
        varchar password "hash bcrypt"
        int language_id FK
        timestamptz sessions_valid_after "invalida tokens anteriores"
        boolean is_deleted "borrado logico"
    }
    clients {
        int id PK
        int user_id FK, UK
        varchar first_name
        varchar last_name
        varchar province
    }
    admins {
        int id PK
        int user_id FK, UK
        varchar first_name
        varchar last_name
    }
    lawyers {
        int id PK
        int user_id FK, UK
        varchar full_name
        varchar bar_number "numero de colegiado"
        boolean verified
    }
    roles {
        int id PK
        varchar name
    }
    user_roles {
        int user_id PK, FK
        int role_id PK, FK
        boolean is_deleted "un solo rol activo por cuenta"
    }
```

### 2. Planes y facturación

Una organización agrupa los despachos de un abogado y tiene un plan. La suscripción congela precio y cupos al contratar. [Ver PNG](docs/database/02-plans-billing.png)

```mermaid
erDiagram
    plans ||--o{ organizations : "plan actual"
    plans ||--o{ subscriptions : "plan contratado"
    organizations ||--o{ subscriptions : "historial"
    subscriptions ||--o{ plan_charges : "cobros"
    organizations ||--o{ plan_charges : "facturado a"
    plans ||--o{ plan_charges : "plan cobrado"
    lawyers ||--o{ organizations : "propietario"
    organizations ||--o{ law_firms : "agrupa despachos"

    plans {
        int id PK
        varchar name "gratuito, basico, premium..."
        decimal monthly_price
        int max_lawyers
        int max_offices
        int max_photos
        boolean online_chat
        boolean leads_access
        int ranking_visibility
    }
    organizations {
        int id PK
        varchar name
        int owner_lawyer_id FK
        int plan_id FK
    }
    subscriptions {
        int id PK
        int organization_id FK
        int plan_id FK
        varchar status "activa, cancelada..."
        numeric price "fijado al contratar"
        varchar billing_cycle "mensual o anual"
        timestamp expires_at
        timestamp downgrade_at "baja programada"
    }
    plan_charges {
        int id PK
        int organization_id FK
        int subscription_id FK
        int plan_id FK
        numeric amount
        timestamp period_start
        timestamp period_end
    }
    lawyers {
        int id PK
        varchar full_name
    }
    law_firms {
        int id PK
        int organization_id FK
        varchar name
    }
```

La vista `organization_plans` calcula los límites vigentes de cada organización (los contratados y, si no hay, los del plan). Todo lo que compruebe cupos lee de ahí, nunca de `plans` directamente.

### 3. Directorio: despachos, abogados y especialidades

El núcleo del producto. [Ver PNG](docs/database/03-directory.png)

```mermaid
erDiagram
    law_firms ||--o{ law_firm_photos : "galeria"
    law_firms ||--o{ law_firm_members : "equipo"
    lawyers ||--o{ law_firm_members : "pertenece a"
    ranks ||--o{ law_firm_members : "cargo"
    law_firms ||--o{ invitations : "envia"
    lawyers ||--o{ invitations : "invita"
    law_firms ||--o{ success_cases : "casos de exito"
    lawyers ||--o{ lawyer_translations : "textos por idioma"
    lawyers ||--o{ verifications : "verificacion"
    law_firms ||--o{ verifications : "verificacion"
    categories ||--o{ category_translations : "nombre por idioma"
    categories ||--o{ lawyer_categories : "especialidad"
    lawyers ||--o{ lawyer_categories : "ejerce"
    categories ||--o{ law_firm_categories : "especialidad"
    law_firms ||--o{ law_firm_categories : "ofrece"
    categories ||--o{ professional_applications : "area solicitada"

    law_firms {
        int id PK
        int organization_id FK
        varchar name
        varchar type "individual o colectivo"
        varchar modality "presencial, online o ambas"
        varchar city
        varchar province
        float latitude
        float longitude
        boolean verified
        varchar public_code UK "codigo opaco de la URL publica"
        timestamp locked_at "bloqueado por limite del plan"
    }
    law_firm_photos {
        int id PK
        int law_firm_id FK
        varchar url
        boolean is_cover
    }
    lawyers {
        int id PK
        int user_id FK
        varchar full_name
        varchar bar_number
        varchar bar_association
        varchar national_id "cifrado por la app"
        boolean verified
    }
    lawyer_translations {
        int id PK
        int lawyer_id FK
        int language_id FK
        text description
        text biography
    }
    law_firm_members {
        int id PK
        int law_firm_id FK
        int lawyer_id FK
        int rank_id FK
        boolean is_founder
    }
    ranks {
        int id PK
        varchar name
        int authority_level
    }
    invitations {
        int id PK
        int law_firm_id FK
        int invited_by FK
        varchar destination_email
        varchar token UK
        varchar type "invitacion o alta_directa"
        varchar status "pendiente, aceptada, expirada, cancelada"
        timestamp expires_at
    }
    verifications {
        int id PK
        int lawyer_id FK "o law_firm_id, nunca ambos"
        int law_firm_id FK
        varchar entity_type "abogado o bufete"
        varchar result "ok, error, pendiente"
    }
    categories {
        int id PK
    }
    category_translations {
        int id PK
        int category_id FK
        int language_id FK
        varchar name
    }
    lawyer_categories {
        int lawyer_id PK, FK
        int category_id PK, FK
    }
    law_firm_categories {
        int law_firm_id PK, FK
        int category_id PK, FK
    }
    success_cases {
        int id PK
        int law_firm_id FK
        varchar title
        date case_date
    }
    professional_applications {
        int id PK
        varchar email
        varchar bar_number
        int category_id FK
        varchar status "pendiente, aprobada, denegada"
        varchar activation_token UK
    }
```

### 4. Interacción: opiniones, chat, avisos y analítica

[Ver PNG](docs/database/04-interaction.png)

```mermaid
erDiagram
    users ||--o{ reviews : "escribe"
    law_firms ||--o{ reviews : "recibe"
    users ||--o{ favorites : "guarda"
    users ||--o{ saved_searches : "guarda"
    categories ||--o{ saved_searches : "filtra por"
    law_firms ||--o{ chat_conversations : "atiende"
    users ||--o{ chat_conversations : "cliente"
    lawyers ||--o{ chat_conversations : "abogado asignado"
    categories ||--o{ chat_conversations : "area"
    chat_conversations ||--o{ chat_messages : "mensajes"
    law_firms ||--o{ team_conversations : "equipo"
    team_conversations ||--o{ team_messages : "mensajes"
    lawyers ||--o{ team_messages : "emisor"
    notifications ||--o{ notification_reads : "leida por"
    users ||--o{ notification_reads : "lee"
    users ||--o{ analytics_searches : "busca"
    users ||--o{ analytics_views : "visita"
    users ||--o{ analytics_registrations : "se registra"
    law_firms ||--o{ analytics_contacts : "contactado"

    reviews {
        int id PK
        int user_id FK
        int law_firm_id FK
        int rating "1 a 5"
        text comment
        varchar status "pending, approved, rejected"
    }
    favorites {
        int id PK
        int user_id FK
        varchar entity_type "abogado o bufete"
        int entity_id
    }
    saved_searches {
        int id PK
        int user_id FK
        varchar location
        int category_id FK
    }
    chat_conversations {
        int id PK
        int law_firm_id FK
        int client_user_id FK
        int category_id FK
        int lawyer_id FK "nulo hasta que alguien la coge"
        timestamptz last_message_at
        timestamptz closed_at
    }
    chat_messages {
        int id PK
        int conversation_id FK
        varchar sender "client, lawyer, system"
        bytea body "cifrado AES-256-GCM"
    }
    team_conversations {
        int id PK
        int law_firm_id FK
        int low_lawyer_id FK
        int high_lawyer_id FK "pareja ordenada por id"
    }
    team_messages {
        int id PK
        int conversation_id FK
        int sender_id FK
        bytea body "cifrado AES-256-GCM"
    }
    notifications {
        int id PK
        varchar type
        varchar reference_type
        int reference_id
        varchar title
        timestamp resolved_at
    }
    notification_reads {
        int notification_id PK, FK
        int user_id PK, FK
        timestamp read_at
    }
    analytics_searches {
        int id PK
        int user_id FK
        varchar term
        int category_id FK
        int total_results
    }
    analytics_views {
        int id PK
        int user_id FK
        varchar entity_type "bufete o abogado"
        int entity_id
    }
    analytics_registrations {
        int id PK
        int user_id FK
        varchar role
        varchar province
    }
    analytics_contacts {
        int id PK
        int user_id FK
        int law_firm_id FK
        varchar type "telefono, email, whatsapp"
    }
    users {
        int id PK
    }
    law_firms {
        int id PK
    }
    lawyers {
        int id PK
    }
    categories {
        int id PK
    }
```

### Tablas sueltas

Sin relaciones con otras tablas:

| Tabla | Para qué sirve |
|---|---|
| `system_settings` | Ajustes del administrador (clave y valor). La contraseña SMTP se guarda cifrada. |
| `mail_templates` | Plantillas HTML de los correos que envía la plataforma. |

### Resumen de tablas por dominio

| Dominio | Tablas |
|---|---|
| Cuentas y acceso | `languages`, `users`, `clients`, `admins`, `roles`, `user_roles` |
| Planes y facturación | `plans`, `organizations`, `subscriptions`, `plan_charges` |
| Directorio | `law_firms`, `law_firm_photos`, `lawyers`, `lawyer_translations`, `law_firm_members`, `ranks`, `invitations`, `verifications`, `categories`, `category_translations`, `lawyer_categories`, `law_firm_categories`, `success_cases`, `professional_applications` |
| Interacción | `reviews`, `favorites`, `saved_searches`, `chat_conversations`, `chat_messages`, `team_conversations`, `team_messages`, `notifications`, `notification_reads` |
| Analítica | `analytics_searches`, `analytics_views`, `analytics_registrations`, `analytics_contacts` |
| Configuración | `system_settings`, `mail_templates` |

## Cómo probar la demo

Requisitos: Node.js 20 o superior y [pnpm](https://pnpm.io/installation).

```bash
cd frontend
pnpm install
pnpm dev          # http://localhost:3000
```

Sin `.env`, sin backend y sin base de datos. Qué puedes probar:

- La búsqueda con mapa (`/busqueda`), las fichas de despacho y los planes.
- Las pantallas de acceso y registro de cliente, abogado y administrador. Al enviarlas responden «Versión demo: el acceso y el registro están desactivados».
- El cambio de idioma (es/en) y la vista móvil.

Para comprobar que el esqueleto del backend compila (no arranca: necesita la lógica privada y una base de datos):

```bash
cd backend
pnpm install
pnpm build
```

## Aviso sobre los datos

Los nombres de despachos y abogados, teléfonos, correos (`*.example`), descripciones y opiniones son inventados. Las fotos proceden de bancos de imágenes de licencia libre. No corresponden a personas ni empresas reales.

## Licencia

Código disponible solo para consulta y evaluación. Todos los derechos reservados. Consulta [LICENSE](LICENSE).
