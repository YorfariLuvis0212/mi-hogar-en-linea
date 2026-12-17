# Mi Hogar en Línea — Contexto técnico (nuevo sistema)

Documento de contexto vigente del repositorio. Reúne el alcance del producto,
las decisiones técnicas aprobadas y las convenciones de trabajo del equipo.
El historial de cambios vive en [BITACORA.md](./BITACORA.md).

El proyecto es un **monorepo** con dos aplicaciones independientes (`apps/web`
en Next.js y `apps/api` en NestJS) y paquetes compartidos (`packages/`).
Detalle en [docs/architecture](./docs/architecture/README.md) y reparto de
trabajo en [docs/team/roles.md](./docs/team/roles.md).

## 1. Producto

| Atributo           | Definición                                                   |
| ------------------ | ------------------------------------------------------------ |
| Producto           | Mi Hogar en Línea                                            |
| Mercado inicial    | Quibdó, Chocó, Colombia                                      |
| Modelo             | Marketplace inmobiliario de dos lados (arrendamiento)        |
| Plataforma         | Aplicación web responsiva (mobile-first), compatible con PWA |
| Idioma de interfaz | Español                                                      |
| Moneda             | COP                                                          |
| Zona horaria       | America/Bogota                                               |
| Equipo             | Cinco desarrolladores (áreas D1–D5)                          |

Objetivos: visibilizar la oferta de arrendamiento local, facilitar búsqueda y contacto
directo y privado, incorporar controles de confianza y antifraude y construir un
producto mantenible y escalable a otras ciudades de Colombia.

La plataforma facilita el contacto y la gestión. No representa jurídicamente a las
partes, no garantiza titularidad ni seguridad física de los encuentros.

## 2. Estado del proyecto

Este repositorio es una **reconstrucción** del sistema anterior (PHP/MySQL), que se usa
únicamente como referencia funcional. No se continúa desarrollando sobre PHP.

Implementado y verificado:

- Identidad: registro, inicio de sesión, sesión con roles/estado, perfil y cierre de sesión.
- Publicaciones: creación, edición, disponibilidad, archivo y moderación por estado.
- Catálogo: portada, listado con filtros, paginación y ficha con galería en mosaico y
  lightbox.
- Experiencia pública: buscador único por vista (hero en la portada; navbar limitado en
  catálogo y ficha), menú móvil con identidad, grupos, estado activo y CTA de
  publicación, perfil público del anunciante en `/anunciantes/[id]` con sus viviendas
  activas y enlace al sector aproximado en un mapa desde la ficha.
- Mensajería interna privada entre participantes, con bandeja dividida (lista y
  conversación en la misma vista).
- Visitas: solicitud y respuesta (aceptar, rechazar, cancelar, completar), con el
  detalle en modal sobre la agenda.
- Favoritos y notificaciones.
- Paneles: resumen con métricas (vistas, mensajes, visitas) y actividad de 7 días, mis
  inmuebles con filtros, búsqueda y paginación, mensajes, visitas, arrendamientos y
  favoritos; notificaciones con campanita en cabecera y paneles; el perfil se edita en
  modal por pestañas desde el menú de cuenta y como hoja inferior en móvil.
- Administración: moderación de publicaciones, reportes, historial de decisiones y
  analítica por periodos. La revisión de publicaciones y reportes se abre en un modal
  sobre la bandeja, con enlace profundo y sin perder filtros ni paginación.
- Administración de cuentas: directorio con búsqueda y filtros, ficha en modal con
  actividad, verificación de inmobiliarias, suspensión/reactivación y cambio de rol
  con auditoría y notificación.
- Perfiles ampliados: tipo de cuenta (persona/inmobiliaria), intención, datos
  comerciales (razón social, NIT, dirección), presentación, ciudad/barrio y términos.
  La edición se abre en modal desde el menú de cuenta; `/panel/perfil` redirige a ese
  enlace profundo.
- Calidad: lint, tipos, pruebas unitarias, build, E2E y CI.
- PWA: manifest instalable, service worker, página offline y atajos.
- SEO técnico: metadata canónica, sitemap, robots, JSON-LD y Open Graph.
- Accesibilidad: axe con WCAG 2.2 AA sin violaciones automatizadas.
- Monorepo: `apps/web` (Next.js) reutilizado sin cambios de lógica, `apps/api`
  (NestJS) como esqueleto y paquetes compartidos `@mh/contracts`, `@mh/database`
  y `@mh/config`.

El **frontend completo** (`apps/web`: público y paneles) se rediseñó con la identidad
vigente; el PHP anterior se usó únicamente como referencia funcional, no como plantilla
visual. El detalle de las tres fases está en `BITACORA.md` (FRONT-001, FRONT-002 y
FRONT-003).

Pendiente (backlog de equipo, no iniciado):

- Bloqueos entre usuarios (modelo `Block`) y controles antiabuso adicionales.
- Analítica avanzada y monetización sin publicidad externa.
- Arrendamientos y contratos (alcance y requisitos legales diferenciados).
- Rendimiento con datos de campo (RUM) y pruebas en dispositivos reales.
- Modelo de datos del sistema anterior migrado (si se aprueba traer datos reales).
- Despliegue continuo a Vercel: workflow y guía listos; falta crear el proyecto y los
  tres secretos (`VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`).

## 3. Stack y restricciones

| Capa               | Tecnología                                                                                     |
| ------------------ | ---------------------------------------------------------------------------------------------- |
| Framework (web)    | Next.js 16 (App Router, Turbopack)                                                             |
| Framework (API)    | NestJS 11 (REST, módulos por dominio)                                                          |
| Monorepo           | pnpm Workspaces + Turborepo                                                                    |
| UI                 | React 19, Tailwind CSS 4, shadcn/ui (estilo `base-nova` sobre `@base-ui/react`)                |
| Lenguaje           | TypeScript estricto                                                                            |
| Autenticación      | better-auth (adaptador Prisma, plugin `nextCookies`)                                           |
| Base de datos      | PostgreSQL en Neon                                                                             |
| ORM                | Prisma 7 con adaptadores (`@prisma/adapter-neon` en producción, `@prisma/adapter-pg` en local) |
| Validación         | Zod                                                                                            |
| Pruebas            | Vitest + Testing Library (jsdom); Playwright + axe-core (E2E)                                  |
| Calidad            | ESLint, Prettier (+ plugin Tailwind), CI en GitHub Actions                                     |
| Despliegue         | Vercel                                                                                         |
| Gestor de paquetes | **pnpm** (no usar npm)                                                                         |

Restricciones vigentes:

- No usar PHP, MySQL, XAMPP ni Cloudinary.
- Evitar microservicios, Redis, colas y servicios pagos sin requisito comprobado.
- No versionar secretos, credenciales, datos personales ni binarios de `uploads/`.
- No introducir abstracciones innecesarias; cada decisión responde a un requisito real.

## 4. Estructura del repositorio

```
mi-hogar-en-linea/
├── apps/
│   ├── web/                # @mh/web — Next.js 16 (App Router)
│   │   ├── e2e/            # Playwright: público, acceso, PWA y accesibilidad
│   │   ├── prisma/         # seed de datos de demostración y fixture E2E
│   │   └── src/
│   │       ├── app/        # Rutas (App Router). Páginas y route handlers
│   │       ├── components/ # Componentes compartidos (ui/, layout/, forms/)
│   │       ├── lib/        # Infraestructura: auth, form, format, utils
│   │       └── modules/    # Dominios funcionales (ver abajo)
│   └── api/                # @mh/api — NestJS (API REST)
├── packages/
│   ├── contracts/          # @mh/contracts — Zod, roles y permisos compartidos
│   ├── database/           # @mh/database — Prisma, migraciones y cliente
│   └── config/             # @mh/config — tsconfig base del monorepo
├── docs/                   # architecture/, team/ y legacy/
├── AGENTS.md
├── BITACORA.md
└── .github/                # CI (GitHub Actions)
```

Dominios en `apps/web/src/modules/`:

| Módulo           | Rol                                                                               |
| ---------------- | --------------------------------------------------------------------------------- |
| `identity/`      | Sesión, acciones y formularios de cuenta (esquemas y permisos en `@mh/contracts`) |
| `properties/`    | Servicio, acciones, filtros, tarjeta, formulario y favoritos-visual               |
| `messaging/`     | Conversaciones, mensajes y acciones                                               |
| `visits/`        | Solicitudes de visita y respuestas                                                |
| `favorites/`     | Inmuebles guardados                                                               |
| `notifications/` | Notificaciones por usuario                                                        |
| `audit/`         | Registro auditable de operaciones sensibles                                       |

Cada dominio sigue el patrón: esquemas Zod (en `@mh/contracts`) → `service.ts`
(lecturas) → `actions.ts` (server actions) → componentes `*.tsx`. Los servicios
migran progresivamente hacia `apps/api` (NestJS).

## 5. Convenciones

- **Idioma**: interfaz, mensajes y documentación en español; identificadores de código en inglés.
- **Rutas**: en español (`/propiedades`, `/panel/inmuebles`, `/iniciar-sesion`).
- **Alias**: `@/*` → `./src/*` dentro de `apps/web`.
- **Validación**: toda entrada se valida con Zod en el servidor antes de persistir.
- **Autorización**: se verifica en el servidor por rol y por pertenencia del recurso.
- **Errores**: `FormState` centralizado (`{ status, message, fieldErrors }`) para formularios.
- **UI**: componentes `base-nova` usan la prop `render={<Link .../>}` (no `asChild`).
- **Estilos**: tokens en `src/app/globals.css` (`@theme inline`); no usar colores sueltos.

## 6. Modelo de datos (resumen)

`User` (rol `USER|ADMIN|SUPER_ADMIN`, estado `ACTIVE|SUSPENDED|DELETED`, tipo
`PERSON|AGENCY`, intención `RENT|LIST|BOTH`, datos comerciales y `verifiedAt`), `Account`,
`Session`, `Verification` · `Property` (moderación y disponibilidad independientes),
`PropertyMedia`, `Favorite` · `Conversation`, `ConversationParticipant`, `Message` ·
`Visit` · `Report`, `Block` · `Lease`, `Contract` · `Notification`, `AuditLog`.

Principio: la ubicación se expone a nivel de barrio; `addressLine` es privada y solo la
ven el propietario y los moderadores.

## 7. Seguridad y privacidad

- Autenticación mantenida (better-auth) con sesiones seguras y revocables.
- Autorización por rol, estado de cuenta y pertenencia; siempre en el servidor.
- Conversaciones privadas con acceso exclusivo a participantes.
- El service worker cachea solo estáticos e imágenes; las páginas se resuelven
  primero contra la red y el HTML autenticado no se almacena.
- Protección de datos personales y de direcciones exactas.
- Validación y procesamiento seguro de entradas; mensajes antifraude en la interfaz.
- Registro auditable (`AuditLog`) de operaciones sensibles.
- Suspensión de cuentas con motivo obligatorio, cierre de sesiones, auditoría y
  notificación; el cambio de rol y la modificación de cuentas administrativas quedan
  reservados al superadministrador.
- Tratamiento de datos conforme a la legislación colombiana (revisión jurídica pendiente).

Deuda de seguridad conocida a resolver por el equipo:

- Rate limiting y controles antiabuso en server actions y endpoints.
- Cabeceras de seguridad y política de CSRF/CORS explícita en `proxy.ts`.
- Verificación de anunciantes y flujo privado de documentos de identidad.

## 8. Entornos y variables

Variables requeridas (ver `.env.example`): `DATABASE_URL`, `BETTER_AUTH_SECRET`,
`BETTER_AUTH_URL`, `NEXT_PUBLIC_APP_URL` (web) y `PORT`, `WEB_ORIGIN` (API).

El adaptador de Prisma se elige por host: si `DATABASE_URL` apunta a `neon.tech`/`neon.build`
se usa `@prisma/adapter-neon`; en caso contrario, `@prisma/adapter-pg` (desarrollo local).

| Ambiente   | Finalidad                                  |
| ---------- | ------------------------------------------ |
| Desarrollo | PostgreSQL local y datos sintéticos (seed) |
| Preview    | Validación de PR con datos sintéticos      |
| Producción | Neon + Vercel, acceso restringido          |

## 9. Scripts

Se ejecutan desde la raíz del monorepo y se orquestan con Turborepo:

```bash
pnpm dev           # desarrollo de web + api (compila antes los paquetes)
pnpm build         # build de producción
pnpm lint          # ESLint
pnpm typecheck     # tsc --noEmit
pnpm test          # Vitest (modo watch)
pnpm test:run      # Vitest (una vez)
pnpm format        # Prettier
pnpm db:generate   # genera el cliente de Prisma
pnpm db:migrate    # migraciones en desarrollo
pnpm db:deploy     # aplica migraciones (entornos)
pnpm db:push       # sincroniza el esquema sin migración
pnpm db:studio     # Prisma Studio
pnpm db:seed       # datos de ejemplo (no ejecuta en producción)
```

E2E (desde `apps/web` o con `--filter @mh/web`):

```bash
pnpm --filter @mh/web db:seed:e2e       # fixture con anunciante no demo
pnpm --filter @mh/web e2e               # desarrollo; omite la prueba del service worker
E2E_PROD=1 pnpm --filter @mh/web e2e    # build de producción; incluye el service worker
pnpm --filter @mh/web db:seed:e2e:clean # elimina el fixture
```

El fixture E2E es idempotente y no debe ejecutarse contra la base de producción.
Playwright reutiliza un servidor ya activo en el puerto 3100 fuera de CI.

Para una sola aplicación: `pnpm --filter @mh/web <script>` o
`pnpm --filter @mh/api <script>`.

## 10. Calidad y Definition of Done

Estrategia: pruebas unitarias de reglas de negocio, integración de servicios y E2E
de flujos críticos con Playwright. La suite cubre sitio público, acceso y paneles,
PWA/SEO y accesibilidad con axe (WCAG 2.2 AA). En CI se ejecuta contra el build de
producción con PostgreSQL y el fixture no demo; el service worker solo se registra
en producción, así que su prueba se omite en desarrollo.

Definition of Done:

- [ ] Criterios de aceptación satisfechos.
- [ ] Validación de entradas, permisos y privacidad.
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm test:run` y `pnpm build` en verde.
- [ ] E2E de los flujos afectados en verde (`E2E_PROD=1` si cambia PWA o SEO).
- [ ] Migraciones versionadas y revisadas cuando aplique.
- [ ] Sin secretos ni datos personales.
- [ ] PR revisado y aprobado por otro desarrollador.
- [ ] `BITACORA.md` y este documento actualizados cuando corresponda.

## 11. Equipo y distribución de trabajo

| Área | Responsable / dominio                                                      | Ámbito                                                                                          |
| ---- | -------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| D1   | Líder técnico: backend NestJS, identidad y seguridad                       | `apps/api`, better-auth, autorización, cabeceras, antiabuso, despliegue de la API               |
| D2   | Datos y dominio de propiedades                                             | `packages/database` (Prisma, migraciones), `packages/contracts`, propiedades y mensajería       |
| D3   | **Frontend completo y experiencia (UX/UI)** — Erick Manuel Moreno Palacios | Todo `apps/web`: público, paneles, formularios, mensajería, administración, accesibilidad y SEO |
| D4   | Por confirmar con el plan de migración                                     | Su frente anterior (paneles) se integró en D3                                                   |
| D5   | Por confirmar con el plan de migración                                     | Pendiente                                                                                       |

Revisión cruzada: D1 ↔ D3 (identidad/seguridad/contratos de API) y D2 ↔ D3
(propiedades/catálogo/experiencia). Detalle, alcance y límites por área, propietarios por
ruta y primeras tareas en [docs/team/roles.md](./docs/team/roles.md).

### Control de versiones

- `main` protegida; ramas de corta duración por issue.
- Una rama por área de trabajo (D1–D5); el frontend trabaja en `frontend`.
- Convención de ramas: `feat/mh-123-descripcion`, `fix/mh-124-...`,
  `refactor/...`, `chore/...`, `docs/...`, `test/...`.
- Cada PR referencia su issue, describe el cambio, pruebas e impacto y requiere
  revisión humana y CI en verde antes de integrar.

## 12. Registro de decisiones

| ID    | Decisión                                                                                                                                                                             |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| D-101 | Reconstrucción completa en Next.js 16 + TypeScript; el PHP/MySQL queda como referencia funcional.                                                                                    |
| D-102 | PostgreSQL en Neon como base de datos y Prisma 7 como ORM.                                                                                                                           |
| D-103 | better-auth para identidad y sesiones.                                                                                                                                               |
| D-104 | shadcn/ui estilo `base-nova` (sobre `@base-ui/react`) con Tailwind CSS 4.                                                                                                            |
| D-105 | pnpm como gestor de paquetes del repositorio.                                                                                                                                        |
| D-106 | Arquitectura modular por dominios en `src/modules/`.                                                                                                                                 |
| D-107 | Moderación y disponibilidad como estados independientes de la publicación.                                                                                                           |
| D-108 | Dirección exacta privada por defecto; exposición a nivel de barrio.                                                                                                                  |
| D-109 | Adaptador dual de Prisma (Neon en producción, pg en local).                                                                                                                          |
| D-110 | Exclusión de publicidad externa; monetización por planes futuros.                                                                                                                    |
| D-111 | Monorepo con pnpm Workspaces + Turborepo: `apps/web` y `apps/api` independientes.                                                                                                    |
| D-112 | Paquetes compartidos `@mh/contracts`, `@mh/database` y `@mh/config`.                                                                                                                 |
| D-113 | NestJS como backend independiente (REST); migración incremental desde el frontend.                                                                                                   |
| D-114 | Prisma y las migraciones viven en `packages/database`, consumidos por ambas aplicaciones.                                                                                            |
| D-115 | Sin WebSocket en el primer sprint: las funciones serverless de Vercel no alojan conexiones persistentes.                                                                             |
| D-116 | El frontend completo (`apps/web`: público y paneles) se rediseña y reconstruye; el diseño se define primero en Figma y el PHP anterior es referencia funcional, no plantilla visual. |
| D-117 | Una rama por área de trabajo (D1–D5), además de las ramas cortas por issue.                                                                                                          |
| D-118 | PWA con service worker propio: páginas red-first, estáticos e imágenes en caché y HTML autenticado fuera del caché; registro solo en producción.                                      |
| D-119 | SEO técnico centralizado en `lib/site.ts` y `public-metadata.ts`, con sitemap/robots dinámicos, JSON-LD en portada y ficha, y Open Graph generada con la marca.                     |
| D-120 | E2E con Playwright contra el build de producción en CI (PostgreSQL + fixture no demo) y accesibilidad automatizada con axe; el service worker se prueba solo en producción.           |
| D-121 | Lighthouse guía, no bloquea: se corrigen hallazgos medidos (LCP con `priority`); el aviso de meta description en la ficha se documenta como falso negativo del auditor.               |
| D-122 | Cuentas con tipo persona/inmobiliaria, intención y datos comerciales; la verificación se otorga desde administración (`verifiedAt`) y se pierde al volver a persona.                |
| D-123 | Suspensión con motivo obligatorio, cierre de sesiones, auditoría y notificación; solo un superadministrador cambia roles o modifica cuentas administrativas, nunca la propia.        |
| D-124 | Ficha administrativa de usuario en modal con enlace profundo `?usuario=` y control de versión por `updatedAt` para no pisar cambios simultáneos.                                      |
| D-125 | La revisión de publicaciones y reportes se abre en modal sobre la bandeja con `?publicacion=`/`?reporte=`; las rutas `[id]` redirigen y el cierre conserva filtros y página.               |
| D-126 | El panel es modal-first: la bandeja muestra lista y conversación en una vista con `?conversacion=`, el detalle de visita se abre con `?visita=` y el perfil con `?perfil=`; las rutas completas antiguas redirigen y el cierre conserva el contexto. |
| D-127 | Un solo buscador por vista: la portada usa el del hero, el navbar no se renderiza en `/` y en catálogo y ficha se limita a 30rem y se centra en su columna. |
| D-128 | La galería de la ficha es un mosaico de hasta tres fotos con lightbox, anterior/siguiente, contador y teclado; 2,25:1 en escritorio y 4:3 en móvil, sin tira de miniaturas. |
| D-129 | El menú móvil es un drawer con identidad del usuario, grupos con iconos, página activa, CTA de publicación, acceso/registro para invitados, cierre de sesión y ayuda; objetivos táctiles de 44 px. |
| D-130 | El despliegue continuo corre tras `CI` en verde en `main`, omite el despliegue si faltan secretos de Vercel y documenta configuración, migraciones y rollback en `docs/architecture/deploy.md`. |
| D-131 | El catálogo excluye a los propietarios `@demo.mihogar.co` en producción salvo que se arranque con `MH_SHOW_DEMO=1`, un interruptor solo para revisión visual local que nunca debe definirse en un despliegue real. El seed suma 26 viviendas de vitrina para probar densidad y paginación. |
| D-132 | Las notificaciones son por usuario y se consultan en `/panel/notificaciones`; la campanita con contador vive en la cabecera pública, en la topbar de panel y administración y en los menús de cuenta. El panel resume vistas reales (`Property.viewsCount`), actividad de 7 días y estado de las publicaciones; el listado de inmuebles se pagina y filtra en el servidor. El chat fija el alto del compositor para no mover el hilo y muestra una tarjeta del inmueble con portada y precio. Los modales se presentan como hoja inferior hasta 40 rem y el perfil se organiza en pestañas; una inmobiliaria no elige «Buscar arriendo». El indicador «escribiendo…» y un chat único por usuario quedan fuera hasta que exista tiempo real y un cambio de esquema. |
| D-133 | El anunciante tiene perfil público en `/anunciantes/[id]` (nombre, tipo, verificación, presentación, ciudad/barrio, antigüedad y viviendas activas paginadas de 12 en 12 con `?pagina=`; sin contacto ni dirección) y solo existe si tiene oferta visible (404 real en caso contrario). La ubicación se marca con Leaflet + OpenStreetMap en el formulario (sin clave) y la ficha abre el sector en Google Maps redondeando a tres decimales (~110 m); `addressLine` sigue siendo privada y nada se publica sin coordenadas marcadas. |
