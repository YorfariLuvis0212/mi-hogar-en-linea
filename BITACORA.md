# Mi Hogar en Línea — Bitácora técnica (nuevo sistema)

## 1. Propósito

Registro cronológico de los cambios funcionales, técnicos y arquitectónicos del
monorepo. Complementa el historial de Git, las issues y los Pull Requests.

Documento de contexto vigente: [AGENTS.md](./AGENTS.md).
Historial del sistema anterior (PHP/MySQL, solo referencia): repositorio
`mi-hogar-en-linea/docs/BITACORA.md` (copia en [`docs/legacy/`](./docs/legacy)).

## 2. Estándar de registro

- Una entrada por PR relevante, decisión arquitectónica, despliegue o incidente.
- Identificación por fecha ISO (`AAAA-MM-DD`), responsable y referencia verificable.
- Registro de cambios, impacto, validaciones y resultados efectivos.
- Historial conservado en orden cronológico; las rectificaciones se registran como nuevas entradas.
- Exclusión de secretos, credenciales, datos personales y conversaciones privadas.
- No se registra como terminado nada que no esté implementado y verificado.

## 3. Clasificación

`feat`, `fix`, `refactor`, `perf`, `security`, `test`, `migration`, `chore`, `docs`,
`decision`, `release`, `incident`. Los estados de validación se registran como
`PASS`, `FAIL`, `NO EJECUTADO` o `NO APLICA`.

## 4. Historial

### 2026-11-24 — INIT-001 Reconstrucción tecnológica y base del proyecto

- Tipo: `chore`, `decision`.
- Dominio: Arquitectura, infraestructura y documentación.
- Responsable: Equipo — inicialización.
- Referencia: rama `main` (árbol de trabajo, sin commit aún).
- Estado: Integrado en el árbol de trabajo; validado localmente.

#### Objetivo

Iniciar una base de código nueva, independiente de la implementación PHP/MySQL, con el
stack objetivo (Next.js, TypeScript, Tailwind, shadcn/ui, Prisma, Neon, Vercel) y las
convenciones de ingeniería del equipo.

#### Cambios realizados

- Inicialización de la aplicación Next.js 16 + React 19 + TypeScript en `app/`.
- Tailwind CSS 4 con sistema de tokens y paleta propia en `src/app/globals.css`.
- Componentes de shadcn/ui estilo `base-nova` (sobre `@base-ui/react`) en `src/components/ui/`.
- Prisma 7 con esquema del marketplace en `prisma/schema.prisma`, migración inicial
  (`prisma/migrations/20261124120000_init`) y seed de datos sintéticos.
- Adaptador de Prisma dual: `@prisma/adapter-neon` (producción) y `@prisma/adapter-pg` (local).
- Validación de variables de entorno con Zod (`src/lib/env.ts`) y `.env.example`.
- Estructura modular por dominios en `src/modules/`.
- Documentación del nuevo sistema en `docs/AGENTS.md` y `docs/BITACORA.md`.

#### Impacto técnico y funcional

Se establece la base sobre la que el equipo construirá los módulos. No migra datos ni
código del sistema anterior. La línea tecnológica (PHP, MySQL, XAMPP, Cloudinary) queda
descartada para la nueva solución.

#### Validación

| Verificación     | Resultado | Evidencia                    |
| ---------------- | --------- | ---------------------------- |
| `pnpm lint`      | PASS      | Sin errores ni advertencias  |
| `pnpm typecheck` | PASS      | `tsc --noEmit` sin errores   |
| `pnpm test:run`  | PASS      | 7 pruebas en verde           |
| `pnpm build`     | PASS      | Build de producción correcto |

#### Decisiones y documentación

Registradas como D-101 a D-110 en [AGENTS.md](./AGENTS.md).

### 2026-11-24 — INIT-002 Identidad, autenticación y seguridad base

- Tipo: `feat`, `security`.
- Dominio: MH-ID (Identidad y cuenta).
- Responsable: Equipo — inicialización.
- Referencia: rama `main` (árbol de trabajo).
- Estado: Integrado en el árbol de trabajo; validado localmente.

#### Objetivo

Habilitar registro, inicio de sesión, gestión de perfil y control de acceso por rol y
estado de cuenta sobre un esquema de autorización en servidor.

#### Cambios realizados

- Integración de better-auth con adaptador de Prisma y plugin `nextCookies`.
- Server actions de registro, inicio de sesión y actualización de perfil, con validación Zod,
  mensajes en español y protección contra redirecciones abiertas.
- Permisos por rol (`USER`, `ADMIN`, `SUPER_ADMIN`) y utilidades de autorización por pertenencia.
- Sesión de servidor (`getSession`, `requireSession`, `requireRole`) y `proxy.ts` para el filtrado de rutas.
- Páginas de autenticación y estados (`/iniciar-sesion`, `/registrarse`, `/cuenta-suspendida`, `/sin-acceso`).

#### Impacto técnico y funcional

El acceso a paneles y a operaciones privadas queda restringido y validado en el servidor.
La autenticación no depende del sistema anterior.

#### Validación

| Verificación     | Resultado | Evidencia                        |
| ---------------- | --------- | -------------------------------- |
| `pnpm typecheck` | PASS      | Sin errores                      |
| `pnpm test:run`  | PASS      | Pruebas de permisos en verde     |
| `pnpm build`     | PASS      | Rutas de autenticación generadas |

#### Decisiones y documentación

Autorización por rol + estado + pertenencia, siempre en servidor. Ver AGENTS.md §7.

### 2026-11-24 — INIT-003 Propiedades y catálogo público

- Tipo: `feat`.
- Dominio: MH-PROP (Inmuebles y publicaciones) y MH-CAT (Catálogo).
- Responsable: Equipo — inicialización.
- Referencia: rama `main` (árbol de trabajo).
- Estado: Integrado en el árbol de trabajo; validado localmente.

#### Objetivo

Permitir la publicación y administración de inmuebles y su consulta pública con filtros.

#### Cambios realizados

- Esquema de propiedades con estados de moderación y disponibilidad independientes.
- Servicio de consultas: búsqueda con filtros (texto, tipo, precio, habitaciones, barrio),
  destacados, detalle y listado por propietario; la dirección exacta se oculta a terceros.
- Server actions de creación, edición, cambio de disponibilidad y archivado, con auditoría.
- Catálogo público (`/propiedades`), portada (`/`) y ficha del inmueble (`/propiedades/[id]`).
- Formulario reutilizable de publicación (creación y edición) y tarjeta de inmueble.

#### Impacto técnico y funcional

El flujo de publicación nace en estado `PENDING_REVIEW` y solo se expone al público cuando
está aprobado y disponible. La edición devuelve la publicación a revisión.

#### Validación

| Verificación     | Resultado | Evidencia                                            |
| ---------------- | --------- | ---------------------------------------------------- |
| `pnpm typecheck` | PASS      | Sin errores                                          |
| `pnpm build`     | PASS      | Rutas `/propiedades` y `/propiedades/[id]` generadas |

#### Decisiones y documentación

D-107 y D-108 en AGENTS.md.

### 2026-11-24 — INIT-004 Mensajería, visitas, favoritos y notificaciones

- Tipo: `feat`.
- Dominio: MH-CHAT, MH-VISIT, MH-FAV, MH-NOT.
- Responsable: Equipo — inicialización.
- Referencia: rama `main` (árbol de trabajo).
- Estado: Integrado en el árbol de trabajo; validado localmente.

#### Objetivo

Habilitar la interacción entre interesados y anunciantes con privacidad y trazabilidad.

#### Cambios realizados

- Mensajería interna: conversaciones por publicación, acceso exclusivo a participantes,
  envío de mensajes, marcado de lectura y notificación al destinatario.
- Visitas: solicitud, aceptación, rechazo, cancelación y marcado como realizada.
- Favoritos: alta y baja idempotente, y consulta de inmuebles guardados.
- Notificaciones por usuario y contador de no leídas.
- Registro auditable de operaciones sensibles.

#### Impacto técnico y funcional

Las conversaciones y visitas quedan aisladas por pertenencia; se evita el contacto con
usuarios bloqueados. Las notificaciones enlazan a la acción correspondiente.

#### Validación

| Verificación     | Resultado | Evidencia                               |
| ---------------- | --------- | --------------------------------------- |
| `pnpm typecheck` | PASS      | Sin errores                             |
| `pnpm build`     | PASS      | Rutas de mensajería y visitas generadas |

#### Decisiones y documentación

Ver AGENTS.md §4 y §7.

### 2026-11-24 — INIT-005 Paneles de usuario

- Tipo: `feat`.
- Dominio: MH-DASH (Paneles), MH-PROP, MH-FAV, MH-VISIT, MH-CHAT.
- Responsable: Equipo — inicialización.
- Referencia: rama `main` (árbol de trabajo).
- Estado: Integrado en el árbol de trabajo; validado localmente.

#### Objetivo

Ofrecer a propietarios e interesados un espacio unificado para gestionar publicaciones,
conversaciones, visitas, favoritos y su perfil.

#### Cambios realizados

- Shell del panel con navegación por secciones y acceso por sesión (`/panel`).
- Resumen con métricas operativas básicas y notificaciones recientes.
- Gestión de inmuebles del propietario: listado con estado, alta, edición, pausa/activación y archivado.
- Mensajería del panel: lista de conversaciones e hilo con envío de mensajes.
- Visitas con acciones de respuesta, favoritos y edición de perfil.

#### Impacto técnico y funcional

El panel concentra los flujos operativos ya implementados. Refuerza el acceso por sesión
en todo el árbol `/panel`.

#### Validación

| Verificación     | Resultado | Evidencia                             |
| ---------------- | --------- | ------------------------------------- |
| `pnpm lint`      | PASS      | Sin errores ni advertencias           |
| `pnpm typecheck` | PASS      | Sin errores                           |
| `pnpm build`     | PASS      | Rutas `/panel` y `/panel/*` generadas |

#### Decisiones y documentación

Ver AGENTS.md §4.

### 2026-11-24 — INIT-006 Calidad, integración continua y documentación

- Tipo: `chore`.
- Dominio: Ingeniería y gestión del desarrollo.
- Responsable: Equipo — inicialización.
- Referencia: rama `main` (árbol de trabajo).
- Estado: Integrado en el árbol de trabajo; validado localmente.

#### Objetivo

Dejar la base lista para el trabajo colaborativo del equipo, con validaciones automáticas
y convenciones documentadas.

#### Cambios realizados

- Configuración de Vitest (`vitest.config.mts`) y pruebas iniciales de permisos y formato.
- Prettier con plugin de Tailwind.
- Flujo de CI en GitHub Actions (`.github/workflows/ci.yml`): lint, tipos, pruebas y build.
- Plantilla de Pull Request y plantillas de issue (historia de usuario y defecto).
- `.env.example` y excepción en `.gitignore` para versionarlo sin exponer secretos.

#### Impacto técnico y funcional

Cada Pull Request se valida automáticamente antes de integrarse. Queda documentado el
flujo de ramas, revisión y Definition of Done.

#### Validación

| Verificación     | Resultado | Evidencia                   |
| ---------------- | --------- | --------------------------- |
| `pnpm lint`      | PASS      | Sin errores ni advertencias |
| `pnpm typecheck` | PASS      | Sin errores                 |
| `pnpm test:run`  | PASS      | 2 archivos, 7 pruebas       |
| `pnpm build`     | PASS      | 18 rutas + Proxy            |

#### Decisiones y documentación

`docs/AGENTS.md` creado como contexto vigente del nuevo repositorio.

### 2026-11-24 — INIT-007 Reestructuración a monorepo (web + API)

- Tipo: `refactor`, `decision`.
- Dominio: Arquitectura, infraestructura y documentación.
- Responsable: Equipo — inicialización.
- Referencia: rama `feat/reconstruccion-nextjs` (árbol de trabajo).
- Estado: Integrado en el árbol de trabajo; validado localmente.

#### Objetivo

Evolucionar de una aplicación única a un **monorepo profesional** con dos aplicaciones
independientes (frontend y backend) y paquetes compartidos, sin reescribir la lógica de
dominio ya implementada.

#### Cambios realizados

- Estructura de monorepo con pnpm Workspaces (`apps/*`, `packages/*`) y Turborepo como
  orquestador de tareas (`build`, `lint`, `typecheck`, `test:run`, `dev`).
- `apps/web` (@mh/web): aplicación Next.js reutilizada; se migraron los imports a los
  paquetes compartidos y se retiró la duplicación (`lib/prisma.ts`, `lib/env.ts`, esquemas
  y permisos locales).
- `apps/api` (@mh/api): esqueleto NestJS 11 (REST) con `health` y un controlador de
  propiedades de ejemplo que consume los paquetes compartidos.
- Paquetes: `@mh/contracts` (roles, permisos, esquemas Zod), `@mh/database` (Prisma,
  adaptador dual y migraciones) y `@mh/config` (tsconfig base). Los paquetes compilables
  emiten a `dist/` en CommonJS con declaraciones, para ser consumidos por Next.js y NestJS.
- Infraestructura: `.npmrc` con `node-linker=hoisted` y CI ajustado al monorepo.
- Documentación: `docs/architecture/README.md`, `docs/team/roles.md`, `README.md` y
  `AGENTS.md` actualizados.

#### Impacto técnico y funcional

Se separan presentación y backend manteniendo un único repositorio, con contratos y
acceso a datos compartidos. El frontend conserva su comportamiento. La comunicación en
tiempo real queda explícitamente fuera del primer sprint (D-115).

#### Validación

| Verificación        | Resultado | Evidencia                             |
| ------------------- | --------- | ------------------------------------- |
| `pnpm db:generate`  | PASS      | Cliente Prisma 7.10.1 generado        |
| `pnpm lint`         | PASS      | `@mh/api` y `@mh/web` sin errores     |
| `pnpm typecheck`    | PASS      | 6/6 tareas (typegen de Next + `tsc`)  |
| `pnpm test:run`     | PASS      | 2 archivos, 7 pruebas                 |
| `pnpm build`        | PASS      | 18 rutas + Proxy; paquetes compilados |
| `pnpm format:check` | PASS      | Todo el código conforme a Prettier    |

Nota: durante `pnpm build` se registra el error `P1000` de Prisma (sin base de datos en
tiempo de compilación); es esperado y no bloquea el build, ya que las páginas son dinámicas.

#### Decisiones y documentación

D-111 a D-115 en [AGENTS.md](./AGENTS.md). Detalle arquitectónico en
[docs/architecture/README.md](./docs/architecture/README.md) y reparto de trabajo en
[docs/team/roles.md](./docs/team/roles.md).

### 2026-11-24 — INIT-008 Retiro de plantillas de GitHub

- Tipo: `chore`, `decision`.
- Dominio: Ingeniería y gestión del desarrollo.
- Responsable: Equipo — inicialización.
- Referencia: rama `feat/reconstruccion-nextjs` (árbol de trabajo).
- Estado: Integrado en el árbol de trabajo.

#### Objetivo

Mantener en el repositorio únicamente lo necesario para construir, validar y desplegar;
retirar las plantillas de GitHub (Pull Request e issues).

#### Cambios realizados

- Eliminados `.github/pull_request_template.md` y los archivos de
  `.github/ISSUE_TEMPLATE/` (historia de usuario y reporte de defecto).
- Se conserva el flujo de integración continua (`.github/workflows/ci.yml`).
- Referencias actualizadas en `AGENTS.md` y `docs/architecture/README.md`.

#### Validación

| Verificación        | Resultado | Evidencia                         |
| ------------------- | --------- | --------------------------------- |
| `pnpm format:check` | PASS      | Todo el código conforme al estilo |

#### Decisiones y documentación

Rectifica la referencia a plantillas registrada en `INIT-006`.

### 2026-11-24 — INIT-009 Retiro del `.npmrc` sin efecto

- Tipo: `chore`, `fix`.
- Dominio: Infraestructura y toolchain.
- Responsable: Equipo — inicialización.
- Referencia: rama `feat/reconstruccion-nextjs` (árbol de trabajo).
- Estado: Integrado en el árbol de trabajo; validado localmente.

#### Objetivo

Eliminar configuración muerta: el `.npmrc` declaraba `node-linker=hoisted`, ajuste que
pnpm 12 ya no lee desde ese archivo (`pnpm config get node-linker` devuelve `undefined`),
por lo que no surtía efecto alguno.

#### Cambios realizados

- Eliminado `.npmrc`.
- El workspace usa el linker por defecto de pnpm (`isolated`), verificado en
  `node_modules/.modules.yaml`.
- La resolución de los paquetes internos se mantiene por los enlaces del workspace
  (`apps/*/node_modules/@mh/*` → `packages/*`).

#### Validación

| Verificación     | Resultado | Evidencia                    |
| ---------------- | --------- | ---------------------------- |
| `pnpm install`   | PASS      | Sin cambios pendientes       |
| `pnpm lint`      | PASS      | 2/2 tareas                   |
| `pnpm typecheck` | PASS      | 6/6 tareas, sin errores      |
| `pnpm test:run`  | PASS      | 3/3 tareas, pruebas en verde |

#### Decisiones y documentación

Rectifica la mención a `.npmrc` de `INIT-007`.

### 2026-11-24 — INIT-010 Unión de historial con `main` y retiro del código legacy

- Tipo: `chore`, `migration`.
- Dominio: Repositorio y CI/CD.
- Responsable: Equipo — inicialización.
- Referencia: rama `feat/reconstruccion-nextjs` (commits `45c7992`, `665d097`).
- Estado: Integrado; validado localmente.

#### Objetivo

Habilitar la Pull Request hacia `main`. Las ramas `main` (proyecto PHP/MySQL) y
`feat/reconstruccion-nextjs` tenían raíces independientes (sin ancestro común), por lo
que GitHub no permitía crear la PR.

#### Cambios realizados

- `git merge origin/main --allow-unrelated-histories` para crear un ancestro común, sin
  conflictos (rutas disjuntas). Commit `45c7992`.
- Retiro de los 73 archivos legacy heredados de `main` (código PHP, esquema MySQL,
  `css/`, `js/`, `uploads/`, `docs/*.pdf`, `DOCUMENTACION.md`, `HISTORIAS_DE_USUARIO.html`),
  conforme a la restricción de no usar PHP/MySQL. Commit `665d097`.
- La copia de referencia del sistema anterior se conserva en `docs/legacy/`.

#### Impacto técnico y funcional

El árbol de la rama queda solo con el monorepo (cero archivos `.php`). La PR hacia `main`
mostrará el monorepo como agregado y el código legacy como eliminado.

#### Validación

| Verificación         | Resultado | Evidencia                |
| -------------------- | --------- | ------------------------ |
| `git merge-base`     | PASS      | Ancestro común `0b0e605` |
| `git ls-files *.php` | PASS      | 0 archivos en el árbol   |

#### Decisiones y documentación

Documenta la operación aprobada por el usuario para desbloquear la PR.

### 2026-11-24 — INIT-011 Corrección del build en CI: variables de entorno en `turbo.json`

- Tipo: `fix`, `ci`.
- Dominio: Repositorio y CI/CD.
- Responsable: Equipo — inicialización.
- Referencia: rama `feat/reconstruccion-nextjs`.
- Estado: Integrado; validado localmente.

#### Objetivo

Corregir el fallo de `pnpm build` en GitHub Actions:

```text
Error: Failed to collect configuration for /api/auth/[...all]
[cause]: Error: La variable de entorno DATABASE_URL no está definida.
      at <unknown> (../../packages/database/src/client.ts:19:11)
```

#### Causa

Turborepo 2.11 ejecuta las tareas en **modo de entorno estricto** (por defecto desde
Turbo 2.x): cada tarea solo recibe las variables declaradas en `turbo.json`. Aunque el
workflow de CI define `DATABASE_URL`, `next build` no la veía al recolectar los datos de
la ruta `/api/auth/[...all]` → `@/lib/auth` → `@mh/database`. En local no se reproducía
porque `apps/web/.env` la aportaba directamente a Next.js.

#### Cambios realizados

- `turbo.json`: nuevo bloque `globalEnv` con `DATABASE_URL`, `BETTER_AUTH_SECRET`,
  `BETTER_AUTH_URL`, `NEXT_PUBLIC_APP_URL` y `WEB_ORIGIN`, para que todas las tareas las
  reciban.

#### Validación

| Verificación                     | Resultado | Evidencia              |
| -------------------------------- | --------- | ---------------------- |
| `pnpm build` sin `apps/web/.env` | PASS      | 4/4 tareas; 16 páginas |

#### Decisiones y documentación

La verificación se hizo ocultando `apps/web/.env` y exportando las variables solo en el
entorno del proceso, replicando las condiciones de CI. El error `P1000` de Prisma que
aparece durante el build es no fatal y se tolera cuando la base de datos no está
disponible.

### 2026-11-24 — INIT-012 Alcance del frontend público (área D3) y rama por área

- Tipo: `docs`.
- Dominio: Equipo y gobernanza.
- Responsable: Erick Manuel Moreno Palacios (D3).
- Referencia: rama `feat/reconstruccion-nextjs`.
- Estado: Documentado; desarrollo aún no iniciado.

#### Objetivo

Alinear la documentación del repositorio con el plan de migración y ejecución vigente
(8 sprints, 16 semanas), que identifica las áreas de trabajo como **D1–D5**: el titular
asume exclusivamente el área **D3 — Frontend Público** y cada área trabaja en su propia
rama.

#### Cambios realizados

- `docs/team/roles.md`: las áreas pasan a identificarse como D1–D5 y se añade la sección
  **Rol D3 — Frontend Público** con alcance, límites, titulares esperados de los contratos
  de API y entregables por sprint (S0–S7). Se documenta la convención de una rama por área.
- `AGENTS.md`: tabla de equipo alineada (D1–D5), mención del titular de D3, convención de
  rama por área y decisiones `D-116` (el frontend público se reconstruye desde un diseño
  propio en Figma) y `D-117` (una rama por área de trabajo).
- Se explicita que el frontend público se **rediseña y reconstruye**: la interfaz actual
  sirve de base técnica y el sistema PHP solo como referencia funcional.

#### Alcance excluido

Arrendamientos y plantillas PDF (MH-050, MH-051), panel administrativo, dashboard privado
del propietario, chat completo, servicios NestJS, Prisma y base de datos.

#### Validación

| Verificación        | Resultado | Evidencia                      |
| ------------------- | --------- | ------------------------------ |
| `pnpm format:check` | PASS      | Documentos conformes al estilo |

#### Decisiones y documentación

El desarrollo del frontend público no inicia hasta recibir los diseños de Figma. Las tareas
de arrendamientos y PDF pasan a D4.

### 2026-11-24 — INIT-013 El área D3 pasa a cubrir todo el frontend (`apps/web`)

- Tipo: `docs`.
- Dominio: Equipo y gobernanza.
- Responsable: Erick Manuel Moreno Palacios (D3).
- Referencia: rama `feat/reconstruccion-nextjs`.
- Estado: Documentado; desarrollo aún no iniciado.

#### Objetivo

Registrar la decisión del equipo: el titular asume el **frontend completo**, no solo la
experiencia pública.

#### Cambios realizados

- `docs/team/roles.md`: D3 pasa a «Frontend completo» (`apps/web`: público, paneles,
  formularios, mensajería en UI y administración/moderación); se fusionan los entregables
  por sprint que el plan repartía entre D3 y D4; `apps/web/**` queda a cargo de D3 con
  revisión de D1 y D2.
- `AGENTS.md`: tabla de equipo actualizada, decisión `D-116` ampliada al frontend completo
  y rama del área renombrada a `frontend`.
- D4 queda por confirmar con el plan de migración: su frente anterior (paneles) se integró
  en D3.

#### Alcance excluido

`apps/api` (NestJS), `packages/database` (Prisma y migraciones), `packages/contracts` y las
operaciones de base de datos. La generación de documentos y PDF de contratos corresponde al
backend.

#### Validación

| Verificación        | Resultado | Evidencia                      |
| ------------------- | --------- | ------------------------------ |
| `pnpm format:check` | PASS      | Documentos conformes al estilo |

#### Decisiones y documentación

Amplía el alcance registrado en `INIT-012`. El diseño en Figma cubre el frontend completo.

### 2026-12-02 - FRONT-001 Rediseño integral del frontend público y paneles

- Tipo: `feat`, `refactor`.
- Dominio: Frontend (`apps/web`), identidad visual y experiencia.
- Responsable: Erick Manuel Moreno Palacios (D3).
- Referencia: rama `feat/frontend-navegacion-acceso`.
- Estado: Implementado y validado localmente; pendiente de PR.

#### Objetivo

Reconstruir la experiencia completa de `apps/web` (sitio público, acceso, panel y
administración) con una identidad propia y coherente, sin modificar el backend ni el
modelo de datos.

#### Cambios realizados

- Identidad visual: lockup de la casita sonriente con el wordmark «Mi Hogar en Línea»,
  tipografía única Nunito, paleta cálida con verdes apagados (`#2e6c4f`, `#faf7f1`,
  `#e9f1e6`, `#f2ede3`) y radios unificados (`--radius-card`, `--radius-control`,
  `--radius-chip`). Se eliminaron gradientes, blobs, orbes, chips flotantes, la bandera
  del Chocó y los puntos amarillos parpadeantes.
- Marca e iconos: favicon, `icon.png`, `apple-icon.png`, manifest PWA e imagen Open Graph
  corregidos y verificados en 32/512/180 px y 192/512/maskable.
- Navegación pública: header de tres columnas con navegación centrada, sin «Quibdó,
  Chocó», menú móvil a partir de 60rem y botón «Publicar vivienda» sin saltos de línea.
  `SiteChrome` oculta header y footer en `/ingresar`, `/registro`,
  `/recuperar-contrasena`, `/panel` y `/admin`.
- Portada y catálogo: hero editorial sin elementos flotantes, buscador con controles
  personalizados, filtros por sector, cinco viviendas recientes en una fila desde 75rem,
  tarjetas compactas y ficha con galería coherente para una o dos fotos.
- Acceso: pantallas de login y registro sin chrome público, con `auth-box` de altura
  estable (misma geometría en 390 y 1440), inputs personalizados (incluido el selector de
  contraseña), «Volver al inicio» con contenedor redondeado y sin saltos entre formularios.
- Panel: `DashboardShell` propio con sidebar, topbar y drawer móvil; panel, administración
  y páginas de gestión sin aside ni footer públicos. Métricas reales de publicaciones,
  mensajes, visitas y favoritos, y navegación de administración separada.
- Publicación de inmuebles: carga de fotos por arrastrar y soltar o selector (sin campos
  de URL), compresión en el navegador a WebP/JPEG, límite de 12 fotos, selección de
  portada y previsualización; `bodySizeLimit` de server actions a 12 MB. El seed usa
  fotografías de Unsplash con atribución y la allowlist de `verifiedPhoto` acepta data
  URLs.
- Precios: `CurrencyInput` con separador de miles y dos decimales; `formatCurrency`
  muestra COP con decimales y se cubrió con pruebas.
- Componentes y accesibilidad: todos los controles dejan de usar el aspecto nativo del
  navegador; los enlaces con apariencia de botón usan `buttonClasses()` (en lugar de
  anidar un `<button>` dentro de un `<Link>`), se corrigió la etiqueta del menú de cuenta
  y se respetan `prefers-reduced-motion` y los estados de foco.
- Documentación: se aplicaron las guías de Modern Web Guidance `css-layout`,
  `responsive-design`, `motion`, `branded-select-styling` y `forms`.

#### Impacto técnico y funcional

El sitio público y los paneles quedan separados visual y estructuralmente: el chrome
público no se renderiza en las rutas de acceso ni de gestión, y el panel usa su propio
shell responsivo. La publicación de inmuebles ya no depende de URLs externas y funciona
de extremo a extremo en el entorno local.

La identidad y los componentes son reutilizables por el resto de `apps/web`; no se
modificaron contratos de API, servicios del backend ni el esquema de Prisma.

#### Validación

| Verificación                      | Resultado | Evidencia                                                                                       |
| --------------------------------- | --------- | ----------------------------------------------------------------------------------------------- |
| `pnpm --filter @mh/web lint`      | PASS      | Sin errores de ESLint                                                                           |
| `pnpm --filter @mh/web typecheck` | PASS      | `tsc --noEmit` sin errores                                                                      |
| `pnpm --filter @mh/web test:run`  | PASS      | 4 archivos, 13 pruebas                                                                          |
| `pnpm --filter @mh/web build`     | PASS      | 32 rutas generadas                                                                              |
| QA visual 390/912/1440/1920       | PASS      | Sin desbordamiento horizontal en portada, catálogo, ficha, acceso, panel y páginas informativas |
| Carga de fotos                    | PASS      | 2 fotos comprimidas a WebP, data URLs persistidas y visibles al editar                          |
| Panel y administración            | PASS      | Sin chrome público, drawer móvil de 304 px y menú de cuenta operativo                           |
| `pnpm db:seed`                    | PASS      | 5 viviendas aprobadas visibles                                                                  |

#### Decisiones y documentación

- Las fotos se guardan como data URLs en `PropertyMedia.url` mientras no exista un
  endpoint de subida; el límite de 12 MB cubre el caso de demostración. Cuando el backend
  exponga almacenamiento, el componente solo debe cambiar el destino de la carga.
- Se retiró la dependencia `border-beam`: el aviso de «Mensaje enviado» usa check y texto,
  coherente con la prohibición de efectos decorativos tipo IA.
- Los enlaces de navegación se renderizan como `<a>` reales con estilos de botón para
  conservar semántica y accesibilidad.

#### Limitaciones

- QA ejecutado con Chrome headless en Windows; no se probaron Safari, Firefox ni lectores
  de pantalla reales.
- No hay E2E automatizado; la validación de flujos se hizo con scripts de Puppeteer
  temporales.

### 2026-12-03 - FRONT-002 Moderación, búsqueda y administración

- Tipo: `feat`, `fix`.
- Dominio: Frontend (`apps/web`), administración, catálogo y experiencia.
- Responsable: Erick Manuel Moreno Palacios (D3).
- Referencia: rama `feat/frontend-moderacion-busqueda`.
- Estado: Implementado y validado localmente; pendiente de PR.

#### Objetivo

Completar la segunda fase del rediseño con la operación real de administración, la
búsqueda con sugerencias y el orden del catálogo, y el cierre de los flujos de
reportes, visitas, perfil y responsive, sin modificar el backend ni el esquema.

#### Cambios realizados

- Moderación: bandejas de publicaciones y reportes en `/admin` con pestañas por
  estado, búsqueda, conteos y paginación; detalle de publicación con fotos, datos
  del anunciante e historial de decisiones. Aprobar publica y notifica al
  propietario; rechazar o retirar exige un motivo de al menos 10 caracteres y
  conserva `rejectionReason`; retirar una publicación aprobada la oculta y permite
  corregirla. Las transiciones usan `updatedAt` como versión para evitar decisiones
  sobre datos desactualizados y registran `AuditLog` y `Notification`.
- Reportes: formulario público en la ficha con motivo y descripción, un solo
  reporte activo por vivienda y usuario, y bloqueo de reportes sobre la propia
  publicación. La bandeja muestra la vivienda reportada como título y el motivo
  como subtítulo; el detalle separa «Motivo» y «Descripción», permite marcar en
  revisión, resolver o descartar, y conserva el historial.
- Analítica: periodos de 7, 30 y 90 días, comparación con el periodo anterior,
  actividad por fecha con tabla accesible y oferta visible por barrio. El gráfico
  usa reglas posicionadas en lugar de gradientes.
- Búsqueda: combobox en la barra de navegación con sugerencias a partir de dos
  caracteres (título, barrio, ciudad y descripción), búsqueda sin tildes,
  navegación con flechas, `Escape`, `Enter` y cierre al perder el foco. Nuevo
  endpoint `GET /api/inmuebles/sugerencias` con límite de cinco resultados.
- Catálogo: orden por relevancia, más recientes, menor precio y mayor precio;
  filtros aplicados como enlaces removibles; hoja de filtros móvil con precio
  mínimo y máximo; limpieza de parámetros vacíos y redirección a la última página
  válida.
- Panel: resumen con mensajes no leídos reales (consulta sobre todos los mensajes,
  no solo el último), próximas visitas confirmadas y acciones de aceptar,
  rechazar, cancelar y completar visitas. Perfil con foto comprimida en el
  navegador (384 px, WebP/JPEG, validación estricta) y guardado condicionado.
- Ficha y tarjetas: galería coherente para una o dos fotos, panel de contacto con
  reporte y tarjetas compactas reutilizadas en portada, catálogo y favoritos.
- Marca y acceso: logo regenerado a 640×276 WebP (52 KB) para que el optimizador
  entregue 256/384 px en lugar de una fuente pequeña; `auth-box` con altura mínima
  compartida para que login y registro conserven la misma geometría en 390 y 1440.
- Responsive y componentes: revisión a 1920, 1440 y 390, drawer de administración,
  hoja de filtros, diálogos y menús con radios y foco coherentes. Se mantuvieron
  las guías de Modern Web Guidance `css-layout`, `responsive-design`, `motion`,
  `branded-select-styling` y `forms`.

#### Impacto técnico y funcional

La administración deja de ser una vista de consulta y pasa a operar las bandejas:
las decisiones de moderación y reportes actualizan el estado, dejan auditoría y
notifican al propietario. La búsqueda pública gana sugerencias sin tildes y el
catálogo conserva filtros y orden en la URL, con estados vacíos y paginación
coherentes. El panel muestra conteos reales y permite responder visitas, y el
perfil admite foto sin depender de un servicio de subida.

No se modificaron contratos de API, servicios externos ni el esquema de Prisma;
los cambios viven en `apps/web` y en las server actions del frontend.

#### Validación

| Verificación                      | Resultado | Evidencia                                                                                      |
| --------------------------------- | --------- | ---------------------------------------------------------------------------------------------- |
| `pnpm --filter @mh/web lint`      | PASS      | Sin errores de ESLint                                                                          |
| `pnpm --filter @mh/web typecheck` | PASS      | `tsc --noEmit` sin errores                                                                     |
| `pnpm --filter @mh/web test:run`  | PASS      | 4 archivos, 17 pruebas                                                                         |
| `pnpm --filter @mh/web build`     | PASS      | 35 rutas generadas con Next.js 16.4.6                                                          |
| QA visual 1920/1440/390           | PASS      | Sin desbordes, errores de consola ni peticiones fallidas en portada, catálogo, panel y admin   |
| Búsqueda y catálogo               | PASS      | Sugerencias con dos caracteres, orden, `precioMax`, filtros removibles y estado vacío          |
| Filtros móviles                   | PASS      | Hoja «Filtros y búsqueda», precio máximo aplicado y botón siempre alcanzable                   |
| Moderación y reportes             | PASS      | Bandejas, detalle, historial y formularios de decisión operativos en 1440 y 390                |
| Acceso y logo                     | PASS      | Login y registro con la misma geometría en 390/1440; logo servido a 256 px para el slot de 185 |
| Panel, perfil y visitas           | PASS      | Resumen, foto de perfil, próximas visitas y acciones de visita renderizados sin desbordes      |

#### Decisiones y documentación

- Retirar una publicación se persiste como `REJECTED` porque el esquema no tiene un
  estado `WITHDRAWN`; el motivo queda en `rejectionReason` y el propietario puede
  corregir y reenviar. Las transiciones se protegen con `updatedAt` y el estado
  esperado para no pisar cambios de otro moderador.
- La bandeja de reportes usa el título de la vivienda como asunto y el motivo como
  subtítulo; el detalle separa motivo y descripción para que la decisión no dependa
  de un único bloque de texto.
- El `auth-box` comparte una altura mínima de 24.25rem para que alternar entre
  login y registro no mueva el formulario ni los enlaces de recursos.
- El logo se sirve desde un WebP de 640×276 y `sizes="185px"`; así el navegador
  recibe 256 px en DPR 1 y 384 px en DPR 2, sin volver a la fuente pequeña anterior.
- La búsqueda se resuelve en SQL sobre una versión sin tildes de título, barrio,
  ciudad y descripción; el mínimo de dos caracteres y el límite de cinco mantienen
  la respuesta rápida y evitan sugerencias ruidosas.

#### Limitaciones

- QA ejecutado con Chrome headless en Windows; no se probaron Safari, Firefox ni
  lectores de pantalla reales.
- No hay E2E automatizado; la validación de flujos se hizo con scripts de Puppeteer
  temporales.
- Las fotos siguen guardándose como data URLs mientras no exista un endpoint de
  subida; el límite de 12 MB cubre el caso de demostración.
- La analítica usa los datos sintéticos del seed y no incluye exportación ni series
  históricas más allá de 90 días.

### 2026-12-05 - FRONT-003 PWA, SEO técnico y calidad automatizada

- Tipo: `feat`, `perf`, `test`, `docs`.
- Dominio: Frontend (`apps/web`), sitio público, PWA y CI.
- Responsable: Erick Manuel Moreno Palacios (D3).
- Referencia: rama `feat/frontend-pwa-seo-calidad`.
- Estado: Implementado y validado localmente; pendiente de PR.

#### Objetivo

Cerrar la tercera fase del frontend con una PWA instalable y con fallback sin
conexión, SEO técnico verificable, accesibilidad medida y pruebas E2E de los
flujos críticos, sin cambiar el backend ni el esquema de Prisma.

#### Cambios realizados

- PWA: manifest con `id`, `scope`, `lang`, `dir`, categorías, `launch_handler`,
  iconos normales y maskable, y atajos a catálogo y publicación. `public/sw.js`
  con versión `mh-v2`: navegación red-first con fallback a `/offline` precacheado
  (sin cookies), estáticos cache-first, imágenes stale-while-revalidate con
  límite de 60, sin cachear HTML autenticado ni `/api`. El worker se registra
  solo en producción y `/sw.js` se sirve con `Cache-Control: no-cache`.
- SEO: `lib/site.ts` centraliza URL, nombre y descripción; `publicMetadata`
  genera canonical, Open Graph y Twitter; `sitemap.ts` publica las rutas
  públicas y las viviendas aprobadas con revalidación de una hora; `robots.ts`
  bloquea panel, admin, API, acceso y offline. JSON-LD `Organization`, `WebSite`
  y `SearchAction` en portada; `RealEstateListing` y `BreadcrumbList` en ficha.
  Nueva imagen OG 1200×630 con Nunito y el lockup, sin chip de ubicación ni
  adornos.
- Accesibilidad: prueba con `@axe-core/playwright` y etiquetas WCAG 2.2 A/AA
  sobre portada, catálogo, ficha, ingreso, registro, panel y administración.
  Resultado inicial: 0 violaciones; no fue necesario corregir contraste, foco ni
  nombres accesibles.
- Rendimiento: medición con Lighthouse en escritorio y móvil; se marcó como
  prioritaria la primera foto del catálogo y la galería de la ficha para mejorar
  el LCP. Se añadió un esqueleto de carga propio de la ficha porque la
  navegación mostraba el esqueleto del catálogo («Cargando viviendas…»).
- E2E: Playwright con 16 pruebas de sitio público, acceso y paneles, PWA/SEO y
  accesibilidad, servidor propio en el puerto 3100 y modo `E2E_PROD=1` contra el
  build de producción. Fixture `prisma/seed-e2e.ts` con un anunciante que no es
  `@demo.mihogar.co`, porque el catálogo de producción excluye a los anunciantes
  demo; comandos `db:seed:e2e` y `db:seed:e2e:clean`, idempotentes.
- CI: `.github/workflows/e2e.yml` con PostgreSQL 16, `db:push`, build, seed demo
  más fixture y Playwright; publica el reporte HTML cuando falla.

#### Impacto técnico y funcional

El sitio se puede instalar como aplicación, abre una página de reintento cuando
no hay red y conserva el catálogo y las imágenes ya visitadas sin guardar HTML
privado. Las páginas públicas exponen metadatos canónicos, sitemap, robots y
datos estructurados coherentes con el contenido visible; la ficha deja de
mostrar el esqueleto del catálogo durante la navegación. La suite E2E y la
medición con axe convierten la calidad en una puerta repetible en cada PR.

No se modificaron contratos de API, servicios externos ni el esquema de Prisma;
los cambios viven en `apps/web` y en el CI.

#### Validación

| Verificación                              | Resultado | Evidencia                                                                 |
| ----------------------------------------- | --------- | ------------------------------------------------------------------------- |
| `pnpm lint`                               | PASS      | Sin errores de ESLint                                                     |
| `pnpm typecheck`                          | PASS      | `tsc --noEmit` sin errores                                                |
| `pnpm test:run`                           | PASS      | 4 archivos, 17 pruebas                                                    |
| `pnpm build`                              | PASS      | 38 rutas con Next.js 16.4.6                                               |
| E2E en desarrollo                         | PASS      | 15 pruebas; la del service worker se omite porque solo corre en producción |
| E2E en producción                         | PASS      | 16/16; el worker sirve `/offline` sin red                                 |
| Accesibilidad axe (WCAG 2.2 AA)           | PASS      | 0 violaciones en 7 pantallas                                              |
| Lighthouse escritorio, portada            | PASS      | 100 rendimiento, 100 accesibilidad, 100 buenas prácticas, 100 SEO         |
| Lighthouse móvil, portada                 | PASS      | 91/100/100/100; TBT 370 ms y TTI 4.8 s                                    |
| Lighthouse móvil, catálogo                | PASS      | 86/100/100/100; LCP 3.3 s (antes 79 y LCP 3.6 s)                          |
| Lighthouse móvil, ficha                   | PASS      | 88-89/100/100/92; LCP 2.9 s                                               |
| QA visual 1920/1440/390                   | PASS      | Portada, catálogo, ficha, acceso, panel, mensajes y administración         |
| Sitemap, robots, manifest, OG e iconos    | PASS      | 200 con el tipo correcto; OG 1200×630 generada                            |

#### Decisiones y documentación

- El service worker se escribe a mano en lugar de añadir `next-pwa`: son menos
  dependencias y permite excluir explícitamente HTML autenticado y `/api`. Las
  páginas van a red primero para no mostrar contenido viejo o de otra sesión.
- La página offline se guarda con `credentials: "omit"` para que la copia sea
  idéntica para cualquier persona que use el equipo.
- El fixture E2E no usa datos demo porque producción los excluye; es la única
  forma de probar el catálogo real sin alterar la regla de negocio. Nunca se
  ejecuta contra producción y se elimina con `db:seed:e2e:clean`.
- El `webServer` de Playwright usa `pnpm exec next dev/start`; pasar `pnpm dev --
  -H …` a la configuración enviaba el `--` literal a Next y el servidor no
  arrancaba.
- Las esperas asíncronas usan `expect.poll`; `waitForFunction` con una función
  async devolvía un Promise truthy y no esperaba.
- Lighthouse marca 92 en SEO en la ficha porque su auditor solo busca
  `<meta name="description">` en `<head>`. Next inserta los metadatos dinámicos
  cuando resuelve `generateMetadata` y desactiva el streaming para los bots que
  exigen metadatos en el head (crawlers de Google, Bingbot, Twitterbot y
  Slackbot). Se verificó la etiqueta en el DOM y el JSON-LD; no se desactiva el
  streaming porque bloquearía el render percibido sin un beneficio medido.
- Se consultaron las guías de Next.js 16 (`progressive-web-apps`,
  `offline-support`, `json-ld`, `sitemap`, `robots`, `testing/playwright` y
  `metadata`) y de Modern Web Guidance (`install-web-app`, `performance` y
  `accessibility`).

#### Limitaciones

- Lighthouse se ejecutó en local con Chromium headless; no son datos de campo y
  los puntajes móviles varían entre corridas. No se probaron dispositivos reales.
- La accesibilidad se midió con axe; no sustituye una revisión con lector de
  pantalla ni pruebas en Safari y Firefox.
- El service worker se verificó en `localhost`; requiere HTTPS en el despliegue.
- El E2E corre solo en Chromium y contra PostgreSQL local con datos sintéticos.
- `Block` y `User.status = SUSPENDED` siguen sin flujo de administración: existen
  en el esquema, pero ninguna pantalla permite usarlos.

### 2026-12-09 — FRONT-004 Administración de cuentas y perfiles ampliados

- Tipo: `feat`, `security`, `migration`, `docs`.
- Dominio: Frontend (`apps/web`), identidad, administración y datos.
- Responsable: Erick Manuel Moreno Palacios (D3).
- Referencia: rama `feat/dashboard-admin-usuarios`.
- Estado: Implementado y validado localmente; pendiente de PR.

#### Objetivo

Completar la administración de cuentas con un directorio operativo, una ficha en modal
y acciones de suspensión, verificación y rol; ampliar el registro y el perfil con los
datos que administración necesita para distinguir personas, inmobiliarias e
intenciones, sin cambiar los contratos de la API.

#### Cambios realizados

- Datos: enums `AccountType` (`PERSON|AGENCY`) y `AccountIntent` (`RENT|LIST|BOTH`);
  campos `accountType`, `intent`, `legalName`, `nit`, `companyAddress`, `bio`, `city`,
  `neighborhood`, `verifiedAt`, `statusReason` y `termsAcceptedAt` en `User`; índices
  `[status, accountType]` y `[createdAt]` en auditoría. Migración aditiva
  `20261209120000_account_profiles`, validada sobre una base vacía junto con la
  migración inicial.
- Contratos: tipos e intenciones, validación de datos comerciales y términos, etiquetas
  compartidas y esquemas `setUserStatusSchema`, `setUserVerificationSchema` y
  `setRoleSchema`.
- Registro, perfil y `/panel/perfil`: tipo de cuenta, intención, datos de empresa,
  presentación, ciudad/barrio, aceptación de términos y visualización de verificación
  y estado. Al volver de inmobiliaria a persona se limpia `verifiedAt` y se retiran los
  datos comerciales.
- Administración: directorio `/admin/usuarios` con búsqueda por nombre, correo,
  teléfono o NIT, filtros por estado y tipo, conteos, paginación y aviso de
  inmobiliarias pendientes; ficha en modal con enlace profundo `?usuario=`, datos de
  contacto, empresa, presentación, actividad, publicaciones, arrendamientos, sesiones e
  historial.
- Acciones: suspender (motivo de 10–300 caracteres, cierre de sesiones, auditoría y
  notificación), reactivar, verificar/retirar inmobiliaria y cambiar rol. La versión
  `updatedAt` evita pisar cambios; nadie puede suspenderse ni cambiarse el rol; solo
  `SUPER_ADMIN` modifica cuentas administrativas.
- Auditoría: `/admin/auditoria` con acciones resueltas a nombres y títulos (Cuenta,
  Publicación, Reporte) en lugar de IDs; búsqueda por acción, entidad o responsable.
- Resumen: métricas de cuentas registradas, inmobiliarias por verificar y cuentas
  suspendidas.
- Semilla: 6 cuentas demo (persona, inmobiliaria verificada, agencia sin verificar y
  cuenta suspendida con motivo), inmuebles, conversaciones, favoritos, visitas,
  arrendamiento, reportes, notificaciones y auditoría; idempotente.
- E2E: fixture `seed-e2e` con una inmobiliaria de apoyo; nueva suite
  `admin-users.spec.ts` para búsqueda, modal profundo, verificación, cambio de rol,
  suspensión/reactivación, auditoría y denegación de acceso.
- Accesibilidad: `aria-label` del menú de cuenta y de los enlaces de notificación
  alineados con el texto visible; axe sigue sin violaciones.
- El menú de cuenta usa iniciales legibles en lugar del avatar generativo anterior,
  manteniendo el mismo espacio y el foco visible.

#### Impacto técnico y funcional

La administración deja de depender de la base de datos para operar cuentas: puede
encontrar una cuenta, entender su contexto, verificar una inmobiliaria, suspenderla con
motivo y reactivarla, con rastro auditable y notificación. El registro recoge desde el
inicio el tipo de cuenta, la intención y los datos comerciales; el perfil permite
completarlos. La migración es aditiva y compatible con los datos existentes: los campos
nuevos tienen valores por defecto o son nulos.

No se modificaron contratos de la API ni servicios externos; el cambio vive en
`apps/web`, `packages/contracts` y una migración aditiva de `packages/database`.

#### Validación

| Verificación               | Resultado | Evidencia                                                                                                      |
| -------------------------- | --------- | -------------------------------------------------------------------------------------------------------------- |
| `pnpm lint`                | PASS      | Sin errores de ESLint                                                                                          |
| `pnpm typecheck`           | PASS      | `tsc --noEmit` en los cinco paquetes                                                                           |
| `pnpm test:run`            | PASS      | 4 archivos, 17 pruebas                                                                                         |
| `pnpm build`               | PASS      | Build de producción correcto; 40 páginas generadas                                                             |
| Migración en base vacía    | PASS      | `20261124120000_init` y `20261209120000_account_profiles`; 11 columnas y 2 índices                             |
| E2E de producción          | PASS      | 19/19 en 1.0 min; 3 pruebas nuevas de administración                                                           |
| QA visual 1920/1440/390    | PASS      | 0 desbordes y 0 errores de consola en usuarios, ficha y auditoría; tabla móvil 356/356 con «Registro» oculto   |
| Accesibilidad axe          | PASS      | WCAG 2.2 AA sin violaciones en público, acceso, panel y administración                                         |

#### Decisiones y documentación

- La suspensión exige motivo (mínimo 10 caracteres), invalida sesiones, registra
  auditoría y notifica; no es un simple cambio de estado.
- Solo `SUPER_ADMIN` puede modificar cuentas `ADMIN`/`SUPER_ADMIN` o cambiar roles;
  nadie puede suspender su propia cuenta ni cambiarse el rol.
- La verificación de inmobiliaria se otorga desde administración con `verifiedAt`; al
  cambiar de `AGENCY` a `PERSON` se pierde, porque los datos comerciales dejan de
  aplicar.
- Las acciones usan `updatedAt` como versión para detectar fichas obsoletas y evitar
  pisar cambios de otro moderador.
- La ficha se abre como modal con enlace profundo `?usuario=` para conservar filtros y
  permitir compartir el contexto sin una página completa.
- La auditoría resuelve nombres y títulos en el servidor; los IDs CUID no se muestran.
- Se mantiene la identidad: Nunito, paleta cálida, radios existentes, sin gradientes ni
  adornos; los controles son los del sistema (`Button`, `Input`, `Textarea`, `Dialog`).
- Decisiones registradas como D-122 a D-124 en `AGENTS.md`.

#### Limitaciones

- El E2E corre solo en Chromium y contra PostgreSQL local con datos sintéticos; no
  cubre Safari ni dispositivos reales.
- La verificación es documental/manual: no hay carga de documentos de identidad ni
  validación automática de NIT; el equipo confirma los datos comerciales.
- El cambio de rol se prueba con el fixture E2E; no se probó una sesión concurrente de
  dos superadministradores sobre la misma ficha.
- No se implementó bloqueo entre usuarios (`Block`); la suspensión es una medida
  administrativa de cuenta.
- El modal administrativo no edita los datos de la persona: ella los actualiza desde su
  perfil y administración solo verifica o controla el acceso.

### 2026-12-10 — FRONT-005 Revisión de publicaciones y reportes en modal

- Tipo: `feat`, `test`, `docs`.
- Dominio: Frontend (`apps/web`), administración y moderación.
- Responsable: Erick Manuel Moreno Palacios (D3).
- Referencia: rama `feat/dashboard-revision-modal`.
- Estado: Implementado y validado localmente; pendiente de PR.

#### Objetivo

Convertir la revisión de publicaciones y reportes en una tarea modal sobre la bandeja,
para revisar el detalle sin perder la búsqueda, el filtro ni la página, y conservar un
enlace profundo compartible. La revisión deja de ser una vista completa independiente.

#### Cambios realizados

- `review-dialog.tsx`: diálogo único con encabezado, estado, metadatos y contenido; el
  cierre navega al enlace de la cola sin el parámetro de revisión.
- `publication-review.tsx`: contenido, ficha, galería con visor anidado, formulario de
  decisión e historial dentro del modal.
- `report-review.tsx`: detalle del reporte, objetivo resuelto, formulario de decisión e
  historial; si el objetivo es una cuenta, muestra nombre y correo y enlaza a
  `/admin/usuarios?usuario=<id>`.
- Colas: `reviewHref` y `ReviewParam` generan enlaces `?publicacion=` y `?reporte=`
  conservando `q`, `estado` y `pagina`; las tablas y los resúmenes del inicio
  administrativo usan ese enlace.
- Rutas `[id]`: `/admin/publicaciones/[id]` y `/admin/reportes/[id]` redirigen a la cola
  con el parámetro de revisión, de modo que los enlaces antiguos siguen funcionando.
- `review.ts`: la ficha de reporte resuelve `targetUser` (nombre, correo y estado) y
  exporta los tipos de detalle e historial.
- La ficha de usuario enlaza sus publicaciones al modal de publicaciones en lugar de la
  ruta `[id]`.
- Estilos del diálogo: ancho máximo de 64rem, una columna por debajo de 49rem y ajuste
  móvil con `100dvh`; el foco inicial sigue en «Cerrar» para no abrir el modal
  desplazado.
- E2E: nueva suite `admin-moderation.spec.ts` (publicación con enlace profundo, recarga,
  cierre y redirección desde `[id]`; decisión de un reporte y retiro de la bandeja) y
  axe del modal de publicación en `accessibility.spec.ts`.
- Fixture E2E: reporte abierto «Reporte de prueba para moderación» para probar la
  decisión desde el modal.
- Playwright: la suite local se limita a 4 workers; con 8 aparecieron timeouts medidos
  de axe y del cierre del modal por contención de CPU, mientras que con 4 y con 1
  (CI) la corrida completa pasa.

#### Impacto técnico y funcional

La moderación conserva el contexto de la bandeja: abrir una publicación o un reporte
agrega un parámetro a la URL, recargar mantiene el modal y cerrar devuelve exactamente
a la búsqueda, el filtro y la página anteriores. Los enlaces profundos se pueden
compartir y las rutas antiguas `[id]` siguen resolviendo. No se modificaron el esquema,
la API ni las reglas de decisión; el cambio vive en `apps/web`.

#### Validación

| Verificación            | Resultado | Evidencia                                                                                                  |
| ----------------------- | --------- | ---------------------------------------------------------------------------------------------------------- |
| `pnpm lint`             | PASS      | Sin errores de ESLint                                                                                      |
| `pnpm typecheck`        | PASS      | `tsc --noEmit` en los cinco paquetes                                                                       |
| `pnpm test:run`         | PASS      | 4 archivos, 17 pruebas                                                                                     |
| `pnpm build`            | PASS      | Build de producción correcto; 40 páginas generadas                                                         |
| E2E de producción       | PASS      | 21/21 en 44.5 s con 4 workers; incluye las 2 pruebas nuevas de moderación y axe del modal                  |
| QA visual 1920/1440/390 | PASS      | 0 desbordes, 0 errores de consola; galería anidada `stacked=2 remaining=1 reviewOpen=true`                 |
| Accesibilidad axe       | PASS      | WCAG 2.2 AA sin violaciones; el checkbox de términos se mide después de la hidratación de Base UI          |

#### Decisiones y documentación

- La revisión se abre en modal sobre la cola con `?publicacion=`/`?reporte=` y las rutas
  `[id]` redirigen; el cierre conserva filtros y página (D-125 en `AGENTS.md`).
- Los reportes con objetivo `USER` resuelven nombre y correo; no se muestran IDs CUID
  crudos en la interfaz.
- El modal de publicación conserva la galería existente; el visor de fotos se abre como
  diálogo anidado y Escape cierra solo la foto, no la revisión.
- El foco inicial del diálogo sigue en el botón de cerrar para evitar que el contenido
  largo desplace el modal al abrir.

#### Limitaciones

- El E2E corre solo en Chromium y contra PostgreSQL local con datos sintéticos; no
  cubre Safari ni dispositivos reales.
- No se probó la decisión simultánea de dos moderadores sobre la misma ficha; el
  formulario conserva la versión `updatedAt` como control de obsolescencia.
- La vista previa se limita a las fotos verificadas; no hay visor de documentos.
- La suite local usa 4 workers por la contención medida; CI mantiene 1 worker.

### 2026-12-11 — FRONT-006 Panel modal-first: bandeja dividida, visitas y perfil

- Tipo: `feat`, `test`, `docs`.
- Dominio: Frontend (`apps/web`), paneles de usuario.
- Responsable: Erick Manuel Moreno Palacios (D3).
- Referencia: rama `feat/panel-modal-first`.
- Estado: Implementado, revisado y validado localmente; PR #6 abierto sobre `feat/dashboard-revision-modal`.

#### Objetivo

Reducir las vistas completas del panel: leer y responder mensajes en una bandeja
dividida, abrir el detalle de una visita en modal sobre la agenda y editar el perfil en
modal desde cualquier página del panel, conservando enlaces profundos y las rutas
antiguas.

#### Cambios realizados

- `/panel/mensajes`: la lista de conversaciones y el hilo seleccionado conviven en una
  sola vista; `?conversacion=` selecciona la conversación y la marca como leída. Sin
  selección se muestra un estado vacío con la indicación de elegir una conversación.
- Móvil: por debajo de 52rem se muestra una sola columna (lista o conversación) y el
  enlace «Conversaciones» vuelve a la bandeja; en escritorio se ven ambas.
- `message-thread.tsx`: hilo reutilizable con desplazamiento al final; el compositor
  sigue debajo y el envío no abandona la vista dividida.
- Rutas y enlaces: `/panel/mensajes/[id]` redirige al enlace profundo; las notificaciones
  y el resumen del panel usan `?conversacion=`.
- `/panel/visitas`: cada fila abre `?visita=`; el modal muestra estado, fecha,
  contraparte, notas, enlace a la vivienda y las acciones disponibles (aceptar,
  rechazar, completar o cancelar) según rol y estado. Escape o el cierre conservan la
  agenda.
- Perfil: `getPanelProfile` y `ProfileDialog` viven en el layout del panel; el menú de
  cuenta abre `?perfil=1` sobre la página actual (incluidos filtros y conversación),
  reutiliza `ProfileForm` y muestra el resumen de cuenta (`ProfileAccount`).
  `/panel/perfil` redirige a `/panel?perfil=1`.
- `visits/labels.ts`: tipos y etiquetas de visita sin Prisma, para que el modal cliente
  no arrastre `@mh/database` al bundle del navegador; el build de Turbopack lo detectó
  como error de módulos de Node (`dns`, `fs`, `net`, `tls`).
- Enlaces auxiliares actualizados al perfil modal en el encabezado público, la ayuda y
  la notificación de verificación administrativa; la revalidación de esa acción usa el
  layout del panel.
- Estilos en `dashboard.css`: workspace de dos columnas, una columna en móvil, modales
  de visita y perfil, foco inicial en «Cerrar» y ajuste a `100dvh`.
- E2E: `panel-modal.spec.ts` cubre lista e hilo, envío de un mensaje, enlace profundo y
  redirección de la ruta antigua, modal de visita con Escape, perfil desde el menú,
  redirección de `/panel/perfil` y axe de los tres estados.
- Playwright: timeout de 45 s documentado. Con 22 pruebas y 4 workers, los escaneos de
  axe midieron entre 20 y 30 s y una corrida agotó el límite por defecto de 30 s en una
  prueba distinta; CI sigue con 1 worker.

#### Revisión propia de UX/UI

Se levantó el build de producción y se recorrió el panel en 1920, 1440 y 390 con
mediciones en el navegador, no solo con capturas. Jerarquía, prioridad y densidad se
mantuvieron; se corrigieron cuatro defectos medidos:

- **Chat móvil**: el encabezado de la página consumía espacio por encima del hilo. Con
  una conversación abierta ahora se oculta; la conversación empieza a 89 px y el
  compositor termina a 761 px de una pantalla de 844 px.
- **Modal de perfil**: el cuerpo del diálogo hacía scroll completo y el botón de cerrar
  se iba con el contenido (medido a `top: −969 px` al bajar). El diálogo pasó a una
  estructura de columna con cuerpo desplazable; tras bajar 983 px, «Cerrar» permanece en
  `top: 14–58 px` y el botón de guardar queda visible.
- **Bandeja**: el timestamp completo necesitaba 123 px y solo tenía 102 px, así que
  partía «p. m.» en dos líneas. Se agregó `formatListTimestamp` (hora si es hoy, «5 de
  mar» en el año, fecha corta si es de otro año): mide 53 px en una línea y el contenido
  de la fila creció de 171 a 220 px.
- **Estado vacío**: se quitó la flecha decorativa sin acción que sugería navegación.

La revisión no encontró problemas de prioridad: el resumen abre con el saludo y la acción
primaria, sigue con los indicadores y coloca conversaciones y visitas antes de actividad
y accesos rápidos. En móvil el orden se conserva en una columna. No se cambiaron la
densidad ni la jerarquía porque no había una medición que lo justificara.

#### Impacto técnico y funcional

El panel deja de navegar a páginas completas para leer un mensaje, revisar una visita o
cambiar el perfil: el contexto (lista, filtros, conversación) se conserva en la URL y se
recupera al cerrar el modal o recargar. Las rutas antiguas siguen funcionando mediante
redirecciones, por lo que los enlaces y notificaciones existentes no se rompen. No se
modificaron el esquema de datos, la API ni las reglas de autorización; el cambio vive en
`apps/web`.

#### Validación

| Verificación            | Resultado | Evidencia                                                                                                  |
| ----------------------- | --------- | ---------------------------------------------------------------------------------------------------------- |
| `pnpm lint`             | PASS      | Sin errores de ESLint                                                                                      |
| `pnpm typecheck`        | PASS      | `tsc --noEmit` en los cinco paquetes                                                                       |
| `pnpm test:run`         | PASS      | 4 archivos, 18 pruebas                                                                                     |
| `pnpm build`            | PASS      | Build de producción correcto; 40 páginas generadas                                                         |
| E2E de producción       | PASS      | 22/22 en 1.2 min con 4 workers; incluye la suite nueva y axe de bandeja, visita y perfil                   |
| QA visual 1920/1440/390 | PASS      | 45 comprobaciones con `qa-panel-modal.mjs`, 0 desbordes y 0 errores de consola; modales dentro de la pantalla |
| Revisión UX medida      | PASS      | Chat móvil sin encabezado (0 px), cierre fijo tras 983 px de scroll y timestamp de 53 px en una línea        |
| Accesibilidad axe       | PASS      | WCAG 2.2 AA sin violaciones en bandeja dividida, detalle de visita y perfil en modal                       |

#### Decisiones y documentación

- El panel es modal-first (D-126 en `AGENTS.md`): bandeja con `?conversacion=`, visita
  con `?visita=` y perfil con `?perfil=`; las rutas completas antiguas redirigen y el
  cierre conserva el contexto.
- En los modales del panel el cierre vive fuera del cuerpo desplazable para que siga
  visible con contenido largo; es una corrección de la revisión, no un cambio de
  componente compartido.
- La fecha de la bandeja usa un formato compacto por cercanía para no partir la hora en
  dos líneas; la fecha completa se conserva en el hilo y en el detalle de la visita.
- El perfil se abre sobre la página actual, no solo sobre el resumen, para no perder la
  conversación o la agenda; Escape lo cierra y elimina únicamente su parámetro.
- El detalle de visita mantiene las acciones existentes dentro del modal; no se duplicó
  la lógica de permisos ni de estados.
- La separación de etiquetas de visita evita importar Prisma desde un componente cliente
  sin cambiar el servicio ni sus consumidores de servidor.
- El timeout de Playwright sube a 45 s por la contención medida de axe, no por lentitud
  de la aplicación.

#### Limitaciones

- El E2E corre solo en Chromium y contra PostgreSQL local con datos sintéticos; no cubre
  Safari ni dispositivos reales.
- La mensajería no es en tiempo real: los mensajes nuevos aparecen al enviar, recargar o
  navegar; no hay WebSocket ni notificaciones push.
- El hilo se desplaza solo cuando el contenido supera su altura máxima; con el seed
  actual el contenido cabe y la medición de scroll es 0.
- El layout del panel consulta el perfil en cada página para alimentar el modal; es una
  lectura pequeña por usuario y no se midió su impacto en producción.
- El modal de perfil no permite cambiar el correo ni la contraseña; esas tareas siguen
  fuera de este alcance.

### 2026-12-11 — FRONT-007 Buscador único, menú móvil, galería y entrega continua

- Tipo: `feat`, `fix`, `ci`, `docs`.
- Dominio: Frontend (`apps/web`) y entrega continua.
- Responsable: Erick Manuel Moreno Palacios (D3).
- Referencia: rama `feat/front-007-experiencia-publica`.
- Estado: Implementado y validado localmente; PR sobre `feat/panel-modal-first`.

#### Objetivo

Cerrar los defectos señalados en la revisión del usuario: duplicidad de buscadores en
la portada, menú móvil sin identidad ni jerarquía, recorte extremo de las fotos de la
ficha y ausencia de despliegue continuo del frontend.

#### Mediciones previas y resultado

| Elemento | Antes | Después |
| --- | --- | --- |
| Buscadores en `/` | 2 formularios: navbar 1082×42 px y hero 1830×72 px en 1920 | 1 formulario (hero); el navbar no se renderiza en la portada |
| Header en `/` a 390 px | 104 px por la segunda fila del buscador | 63 px, una sola fila |
| Buscador del navbar | Ancho libre y sin límite | `min(100%, 30rem)`, 480×44 px centrado en su columna (830–1310 en 1920; 590–1070 en 1440) |
| Galería de la ficha en 1920 | Imagen única 1507×318 px (4,74:1) | Mosaico 1509×671 px (2,25:1): principal 1001×671 e imágenes laterales 464×330 |
| Galería de la ficha en 1440 | 1043×318 px (3,28:1) | Mosaico 1043×463 px (2,25:1) |
| Galería en 390 | 356×194 px; `object-fit: cover` correcto, contenedor 4,7:1 | 358×269 px (4:3), desplazable; sin tira de miniaturas |
| Menú móvil | Hoja de 293 px con enlaces de texto | Drawer de 344 px con identidad, grupos, iconos, CTA y ayuda |
| Despliegue | Solo CI y E2E | Workflow de Vercel con preflight de credenciales y guía de configuración |

#### Cambios realizados

- `navbar-search.tsx`: el buscador del navbar no se renderiza en `/`; en el catálogo y
  la ficha conserva la búsqueda libre por texto y toma el valor de `q`.
- `public.css`: el buscador se limita a 30rem y se centra en su columna; el alto del
  control pasa a 2.75rem para igualar la botonera. En móvil el encabezado de la
  portada recupera una sola fila.
- `mobile-nav.tsx`: drawer con tarjeta de identidad (avatar, nombre, correo), grupos
  «Explorar» y «Tu cuenta», iconos, página activa con `aria-current`, CTA para publicar,
  enlaces de acceso y registro para invitados, cierre de sesión y ayuda al pie.
- `site-header.tsx`: pasa nombre, correo, semilla y foto de la sesión al menú móvil.
- `property-gallery.tsx`: mosaico de hasta tres fotos (principal y laterales), aviso de
  fotografías restantes, lightbox con anterior/siguiente, contador accesible, flechas del
  teclado y foco inicial en «Cerrar». La tira de miniaturas se elimina; el mosaico usa
  2,25:1 en escritorio y 4:3 en móvil.
- `loading.tsx` de la ficha y `admin.css`: el esqueleto y la revisión administrativa usan
  la nueva retícula.
- `.github/workflows/deploy-web.yml`: se ejecuta cuando `CI` termina en verde en `main`
  o de forma manual; un job de preflight omite el despliegue con aviso si faltan
  `VERCEL_TOKEN`, `VERCEL_ORG_ID` o `VERCEL_PROJECT_ID`; luego ejecuta `vercel pull`,
  `vercel build --prod` y `vercel deploy --prebuilt --prod` en el environment
  `production`.
- `docs/architecture/deploy.md`: proyecto, root directory, variables, secretos,
  migraciones, previews y rollback. `docs/architecture/README.md` enlaza la guía.

#### Accesibilidad

La primera corrida de axe detectó `label-content-name-mismatch` en la ficha: el botón de
la foto declaraba «Ampliar foto 1 de 2» mientras su texto visible era «Ver fotos». El
nombre accesible ahora incluye el texto visible del mosaico («Ver fotos» o «+N fotos»)
antes de la acción. La segunda corrida quedó sin violaciones.

#### Validación

| Verificación | Resultado | Evidencia |
| --- | --- | --- |
| `pnpm lint` | PASS | Sin errores de ESLint |
| `pnpm typecheck` | PASS | `tsc --noEmit` en los cinco paquetes |
| `pnpm test:run` | PASS | 4 archivos, 18 pruebas |
| `pnpm build` | PASS | Build de producción correcto; 40 páginas |
| E2E de producción | PASS | 22/22 en 1.2 min con 4 workers |
| Accesibilidad axe | PASS | WCAG 2.2 AA sin violaciones en portada, catálogo, ficha, acceso y paneles |
| QA visual 1920/1440/390 | PASS | Capturas y mediciones de header, buscador, mosaico, lightbox y drawer |
| Cuentas demo | PASS | `admin@demo.mihogar.co` abre `/admin`; `propietario1@demo.mihogar.co` abre `/panel/inmuebles` con 3 publicaciones y `/admin` lo envía a `/sin-acceso` |
| Sintaxis del workflow | PASS | YAML válido; jobs `credentials` y `deploy` con sus pasos |
| Despliegue real | NO VERIFICADO | No hay proyecto Vercel, deployments ni secretos en el repositorio |

La prueba de reportes consume el fixture al resolverlo. En local hay que ejecutar
`pnpm --filter @mh/web db:seed:e2e` antes de la suite para recrear el reporte; en CI el
workflow lo hace antes de Playwright. La primera corrida falló por esa razón y no por
una regresión de la aplicación.

#### Decisiones y documentación

- D-127: un solo buscador por vista. La portada usa el del hero; el navbar se oculta
  allí y se limita a 30rem en el catálogo y la ficha, donde es la única búsqueda libre.
- D-128: la galería de la ficha es un mosaico de hasta tres fotos con lightbox; el
  mosaico mantiene una relación cercana a 2,25:1 en escritorio y 4:3 en móvil.
- D-129: el menú móvil es un drawer con identidad, grupos e iconos, estado activo, CTA
  de publicación y ayuda; los objetivos táctiles conservan 44 px.
- D-130: el despliegue continuo se dispara con `CI` en verde en `main`, omite el
  despliegue si faltan credenciales y documenta secretos, migraciones y rollback.

#### Limitaciones

- El workflow de Vercel no se pudo probar de extremo a extremo: el repositorio no tiene
  proyecto vinculado, deployments ni los tres secretos. La condición de omisión sí está
  implementada.
- El E2E corre solo en Chromium y contra PostgreSQL local con datos sintéticos; el
  fixture debe recrearse antes de cada corrida local.
- El buscador del navbar se mantiene en la ficha por decisión de producto; en móvil el
  encabezado de la ficha mide 106 px por la segunda fila, mientras la portada mide 63 px.
- El mosaico muestra tres fotos como máximo; el resto se consulta en el lightbox.
- Las fotos del seed son de demostración y mezclan ambientes; su contenido no forma
  parte de este cambio.

### 2026-12-12 — FRONT-008 Catálogo de revisión y ajustes de la ficha

- Tipo: `feat`, `docs`.
- Dominio: Frontend (`apps/web`), seed de demostración.
- Responsable: Erick Manuel Moreno Palacios (D3).
- Referencia: rama `feat/front-007-experiencia-publica`.
- Estado: Implementado y validado localmente.

#### Objetivo

Dar al usuario un catálogo con densidad suficiente para revisar tarjetas, filtros y
paginación, y corregir dos detalles señalados en su revisión: la altura que ocupaban
las características de la ficha y el icono de «Cómo funciona» en el menú móvil, que
parecía una función de IA.

#### Mediciones previas y resultado

| Elemento | Antes | Después |
| --- | --- | --- |
| Viviendas visibles | 1 en el build de producción (solo el fixture E2E) | 31: 5 del seed + 26 de vitrina |
| Paginación | Sin volumen para probarla | 12 por página, 3 páginas (12 + 12 + 7); «Siguiente» se deshabilita en la última |
| Características de la ficha | Dos líneas por dato (etiqueta y valor), fila de 46 px | Una línea por dato, fila de 32 px; 4 columnas en 1920/1440 y 2 en 390 |
| Menú móvil | Icono de destellos (`lucide-sparkles`) en «Cómo funciona» | Icono de información (`lucide-info`), sin lectura de función de IA |

#### Cambios realizados

- `prisma/seed.ts`: 26 publicaciones de vitrina repartidas entre `propietario1` y
  `propietario2`, con títulos, barrios, precios, áreas y descripciones coherentes con
  cada tipo. Se prefiere un catálogo creíble al volumen por sí solo.
- Portadas asignadas una por publicación (`showcaseCovers`) para que ninguna de las tres
  páginas repita fotografía; la galería se completa con dos fotos de apoyo del mismo
  tipo. El seed es idempotente y las viviendas nuevas se recrean en cada corrida.
- `modules/properties/service.ts`: `excludeDemoOwners` pasa a
  `NODE_ENV === "production" && MH_SHOW_DEMO !== "1"`. El build de producción muestra
  los datos de demostración solo si se define `MH_SHOW_DEMO=1` al arrancar; la variable
  nunca debe existir en un despliegue real y no se documenta como parte del entorno.
- `experience.css`: `.facts` usa una fila flexible por dato; etiqueta con dos puntos
  pegados, valor en negrita y menos relleno. La retícula mantiene cuatro columnas en
  escritorio y cae a dos en móvil sin desbordar «Parqueaderos».
- `mobile-nav.tsx`: «Cómo funciona» usa `Info` en lugar de `Sparkles`.

#### Validación

| Verificación | Resultado | Evidencia |
| --- | --- | --- |
| `pnpm lint` | PASS | Sin errores de ESLint |
| `pnpm typecheck` | PASS | `tsc --noEmit` en los cinco paquetes |
| `pnpm test:run` | PASS | 4 archivos, 18 pruebas |
| `pnpm build` | PASS | Build de producción correcto; 40 páginas |
| `pnpm db:seed` | PASS | Seed idempotente completado |
| E2E de producción | PASS | 22/22 en 1.0 min con 2 workers y `MH_SHOW_DEMO=1` |
| Catálogo | PASS | 31 viviendas, 12 por página, 3 páginas; portadas distintas en cada página |
| Características | PASS | 32 px por fila, etiqueta y valor en la misma línea en 1920/1440/390 |
| Menú móvil | PASS | «Cómo funciona» renderiza `lucide-info` |
| Cuentas demo | PASS | `admin@demo.mihogar.co` abre `/admin`; `propietario1@demo.mihogar.co` abre `/panel/inmuebles` |

#### Limitaciones

- `MH_SHOW_DEMO=1` es un interruptor de revisión local. Si se define en un entorno
  público, el catálogo expondría cuentas y publicaciones de demostración.
- Las fotos siguen siendo las trece imágenes de `demo-photos.ts`; se reutilizan entre
  viviendas del mismo tipo, aunque no se repiten dentro de una misma página.
- El E2E se ejecutó con 2 workers. Con 4, la prueba de reportes compite por el fixture
  y puede agotarlo antes de que la otra prueba lo resuelva; CI usa un worker.

### 2026-12-12 — FRONT-009 Notificaciones, métricas y pulido de paneles, chat y perfil

- Tipo: `feat`, `fix`, `docs`.
- Dominio: Frontend (`apps/web`), módulo de notificaciones, paneles y chat.
- Responsable: Erick Manuel Moreno Palacios (D3).
- Referencia: rama `feat/front-009-panel-notificaciones`.
- Estado: Implementado y validado localmente.

#### Objetivo

Cerrar la revisión de UX/UI de la ronda: notificaciones con campanita accesibles a
personas, propietarios y administración; métricas reales en el panel; un listado de
inmuebles que se pueda buscar, filtrar y paginar; visitas, arrendamientos y favoritos
con resumen y jerarquía; chat sin saltos al escribir y con vista previa del inmueble;
perfil sin scroll interno y con la intención correcta para inmobiliarias; modales como
hoja inferior en móvil, barras de desplazamiento propias y cierre de sesión operativo.

#### Mediciones previas y resultado

| Elemento | Antes | Después |
| --- | --- | --- |
| Cierre de sesión | El POST a `/api/auth/sign-out` fallaba por CORS al servir la app en `127.0.0.1:3100` con `NEXT_PUBLIC_APP_URL=http://localhost:3000`; la URL seguía en `/panel` | `createAuthClient()` sin `baseURL`; tras `signOut()` se reemplaza a `/` y se refresca el árbol. `/panel` vuelve a `/ingresar?redirect=%2Fpanel` |
| Escritura en el chat | El textarea crecía de 64 a 96 px y empujaba el hilo | Alto fijo de 67.2 px con scroll interno; sonda con dos líneas: `threadH` 317.4, `composerH` 148.4 e `inputH` 67.2 idénticos antes/después, `windowY` 0 |
| Perfil en escritorio | El cuerpo del modal desplazaba (formulario completo + resumen) | Tres pestañas (Perfil, Cuenta, Contacto); cuerpo 535 px = cliente 535 px, sin desbordamiento |
| Perfil en móvil | Modal centrado de 832 px con scroll | Hoja inferior anclada al borde (alto 496 px sobre 844, tope 92 dvh); resumen de cuenta oculto en contenedores ≤ 46 rem y correo movido a la pestaña Cuenta |
| `/panel/inmuebles` | Listado completo sin paginador, búsqueda ni orden | 6 por página (16 inmuebles de `propietario1` = 3 páginas), pestañas por estado con contadores, búsqueda sin acentos, orden por precio |
| Notificaciones | Solo el texto «Actividad reciente» en el panel | Campanita con contador en cabecera pública y topbar de panel/administración; módulo con filtros, agrupación por día, marcar una o todas |
| Métricas | Sin vistas ni serie temporal | Suma de `Property.viewsCount` (1.914 en el seed), 5 tarjetas de resumen y barras de mensajes/visitas de 7 días |
| Modales genéricos en móvil | Centrados, sin gesto de hoja | Anclados abajo, radio superior, asa, animación de entrada/salida y tope 92 dvh; el diálogo de archivar mide 254 px de alto en 390 |

#### Cambios realizados

- Notificaciones: `listNotificationsForUser`, `countNotifications` y
  `countUnreadNotifications` en `modules/notifications/service.ts`; server actions
  `markNotificationReadAction` y `markNotificationsReadAction` con revalidación de
  `/panel`, `/panel/notificaciones` y `/admin`. Página `/panel/notificaciones` con
  filtros Todas/Sin leer, agrupación por día, estados vacíos y acciones por fila.
- Campanita `NotificationBell` (Server Component) en `site-header`, `dashboard-shell`
  (panel y administración), `panel-nav`, menú de cuenta y lista de cuenta móvil.
- Panel: `ownerPortfolioStats` (total, publicadas, revisión, pausadas, archivadas,
  vistas, favoritos) y `loadActivityForUser` (mensajes y visitas por día, zona
  America/Bogota). Reescritura de `/panel` con tarjetas, gráfico de 7 días, desglose
  por estado, conversaciones, próximas visitas, tarjeta de notificaciones y accesos
  rápidos, incluido «Mi perfil».
- `/panel/inmuebles`: pestañas por estado con contador, búsqueda insensible a acentos,
  orden por precio, línea de resultados, vacío de filtro y `Pagination`; cada fila
  muestra vistas y guardados.
- Visitas: resumen (por responder, confirmadas, historial), grupos ordenados, historial
  plegable y portada del inmueble (`propertyCover` en `VisitItem`).
- Arrendamientos: resumen de activos, contratos firmados y canon mensual; fichas con
  hechos en cuatro columnas (dos en móvil). Favoritos: encabezado con conteo y vacío
  accionable conservando las tarjetas públicas.
- Chat: tarjeta del inmueble con portada, precio, barrio y enlace en la cabecera del
  hilo (`propertyCover`/`propertyPrice` en `ConversationView`); compositor de alto fijo;
  animación de entrada de las últimas burbujas. Acceso desde la portada con contadores
  de mensajes y notificaciones para sesiones activas.
- Perfil: pestañas y resumen de cuenta oculto cuando no cabe; correo de acceso en la
  pestaña Cuenta; una inmobiliaria ya no ve «Buscar arriendo» y recibe una nota sobre
  el alcance de su cuenta.
- `globals.css`: barras de desplazamiento discretas y coherentes. `dashboard.css`:
  hoja inferior en `max-width: 40rem` para todos los `dialog-content` (incluidos panel
  y perfil), con animaciones y respeto a `prefers-reduced-motion`.
- `seed.ts`: vistas deterministas por publicación (12–271) para que las métricas y la
  columna de vistas sean visibles en la revisión; el contador real sigue incrementándose
  al abrir la ficha.

#### Validación

| Verificación | Resultado | Evidencia |
| --- | --- | --- |
| `pnpm lint` | PASS | Sin errores ni advertencias |
| `pnpm typecheck` | PASS | `tsc --noEmit` sin errores |
| `pnpm test:run` | PASS | 4 archivos, 18 pruebas |
| `pnpm build` | PASS | Build de producción correcto, incluida `/panel/notificaciones` |
| E2E de producción | PASS | 22/22 en 1.2 min con 2 workers, `E2E_PROD=1` y `MH_SHOW_DEMO=1` |
| Notificaciones | PASS | Campanita «2 sin leer» → 1 tras marcar una → «todo al día» tras marcar todas |
| Gestión de inmuebles | PASS | 6 filas por página; `estado=revision` sin resultados; página 2 con 6 filas; búsqueda `medano` encuentra «Médano» |
| Chat | PASS | Compositor estable con dos líneas; vista previa con portada y precio |
| Perfil | PASS | Escritorio sin scroll interno; hoja inferior de 496 px en 390 |
| Cierre de sesión | PASS | Tras salir, `/` y `/panel` redirige a `/ingresar` |

#### Limitaciones

- El indicador «escribiendo…» no se simula: un estado real exige presencia en tiempo
  real (D-115 descarta WebSocket en Vercel) o un backend de presencia.
- Un solo chat por usuario no se implementó: `Conversation.propertyId` es obligatorio y
  reutilizar la conversación entre inmuebles exige cambiar el esquema y migrar; queda
  para el backend.
- La hoja inferior y el tope de 92 dvh aplican hasta 40 rem; en pantallas muy pequeñas
  cada pestaña del perfil conserva scroll interno cuando su contenido no cabe.
- Las vistas del seed son datos de demostración deterministas, no tráfico real.
- Las notificaciones son internas de la aplicación; no hay correo ni push.

### 2026-12-13 — FRONT-010 Paneles por rol, moderación y barrido de UX/UI en todas las vistas

- Tipo: `feat`, `fix`, `docs`.
- Dominio: Frontend (`apps/web`): portada, catálogo, ficha, acceso, panel, administración.
- Responsable: Erick Manuel Moreno Palacios (D3).
- Referencia: rama `feat/front-009-panel-notificaciones`.
- Estado: Implementado y validado localmente.

#### Objetivo

Cerrar la ronda de pulido aplicando criterios de UX/UI a todas las vistas: que cada
panel responda al rol de quien lo usa (quien busca, quien publica, quien modera), que
los datos se lean sin adornos, que las imágenes rotas no dejen huecos y que la
jerarquía tipográfica no repita etiquetas sobre los títulos.

#### Mediciones previas y resultado

| Elemento | Antes | Después |
| --- | --- | --- |
| Galería de la ficha a 918 px | Carrusel horizontal: las fotos 2 y 3 quedaban en `x=893` y `x=1770`, fuera del lienzo | Mosaico de tres piezas desde 46 rem; en móvil la siguiente foto asoma al 88 % para indicar que se desliza |
| Imagen con URL caída | Recuadro verde vacío, sin aviso | Sonda con `404`: el bloque pasa a «Sin foto disponible» con icono |
| Importes | `$ 950.000,00` en fichas, tarjetas y filtros; la ayuda del formulario prometía «dos decimales» | `$ 950.000` en toda la app; el campo de precio agrupa miles y conserva el valor numérico que espera la validación |
| Tarjetas de resumen del panel | 5 tarjetas: en 900–1000 px quedaba una huérfana en una segunda fila | 4 tarjetas por rol (quien busca: guardadas, mensajes, visitas, avisos; quien publica: inmuebles, vistas, mensajes, visitas por responder) |
| Actividad de 7 días | Las barras de visitas usaban 28 % del verde sobre blanco (≈1,4:1) | Dorado `#a37f2c` (≈3,7:1) para visitas; el verde de marca se mantiene para mensajes |
| Buscador de la portada | Entre 640 y 960 px el botón «Buscar» ocupaba media fila y dejaba un hueco | Ocupa la fila completa en ese rango y vuelve a su columna en escritorio |
| Kickers sobre los títulos | 9 etiquetas («Publicaciones», «Bandeja», «Agenda», «Actividad», «Guardadas», «Contratos», «Para propietarios», «Tu cuenta») | Eliminadas; el `h1`/`h2` carga solo con la jerarquía que le corresponde |
| Cuenta de administración en `/panel` | Panel de vendedor con todo en cero | El menú de cuenta conserva Administración/Auditoría y el panel sigue siendo el de la cuenta, sin métricas de vendedor inventadas |
| Rejillas de administración | «Requiere tu atención» medía 3 columnas para 4 tarjetas (huérfana) y «Salud» 2 para 3 (hueco) | Atención en 2×2 a 912 px y en fila a 1440; salud en 2 columnas con la tercera a todo el ancho; 1 columna a 390 |
| Fechas en las colas de administración | `14/12/202` y `6` en dos líneas: la fecha se partía a mitad de año | `white-space: nowrap` y anchos 50/20/30 en el resumen; a menos de 34 rem la fecha pasa bajo el título y la columna se oculta |
| Gráfico de 7 días del panel | `role="img"` describía el gráfico sin cifras; el tooltip solo existe con puntero | La descripción enumera cada día («sáb: 1 mensaje y 0 visitas…»), legible sin ratón y con lector de pantalla |

#### Cambios realizados

- `/admin`: `modules/admin/dashboard.ts` consolida colas, salud y actividad;
  `dashboard-view.tsx` presenta «Requiere tu atención», publicaciones y reportes en
  cola, salud de la plataforma (moderación, reportes, cuentas y confianza), indicadores
  del período con variación, gráfico de evolución y decisiones recientes. La página
  `/admin` solo obtiene el rango y renderiza la vista.
- `/admin` (rejillas): columnas explícitas por consulta de contenedor —atención 4 y
  salud 3 desde 64 rem, 2 columnas con la tercera tarjeta de salud a todo el ancho
  entre 40 y 64 rem, una columna por debajo— y fechas sin partir en las tablas de cola.
- `/panel`: `getPanelProfile` (con `cache`) alimenta la intención de la cuenta; la
  persona que solo busca arriendo ve un panel de búsqueda (favoritos, mensajes,
  visitas, avisos y tarjetas de exploración) y quien publica ve su cartera. La vista
  detecta pendientes (mensajes, visitas, revisión) y las pone en primer lugar.
- Campana de notificaciones: desplegable con recientes, «Ver todas» y «Marcar leídas»
  (`notification-bell-menu.tsx`), en cabecera pública y topbar de panel/administración.
- Tooltips propios (`components/ui/tooltip-layer.tsx`) con `data-tip`, montados en
  `providers.tsx`; sin dependencia de `title`.
- Portada: fuera «Mis mensajes», «Notificaciones» y «Mi panel» del hero; el chat queda
  como botón flotante (`.chat-fab`) con contador de mensajes sin leer.
- Ficha: `.facts` en píldoras al contenido; mosaico de galería desde 46 rem; respaldo
  de imagen (`verified-photo.tsx` con `onError`); «Guardar» y «Compartir» en la misma
  fila.
- Formularios y dinero: `formatCurrency` sin centavos, `CurrencyInput` en pesos enteros
  y ayuda coherente; campos a 16 px en móvil para evitar zoom.
- Accesibilidad y estados: foco visible uniforme para enlaces y `summary`, objetivos
  táctiles de 44 px en punteros gruesos, `error.tsx` y `global-error.tsx` con
  reintento, esqueleto de carga para `/admin` y `route-state-actions`.
- Limpieza de estilos: `ease-spring` sin rebote, `.section-kicker` retirado y ajustes
  de espaciado en cabeceras de panel.

#### Validación

| Verificación | Resultado | Evidencia |
| --- | --- | --- |
| `pnpm lint` | PASS | Sin errores ni advertencias |
| `pnpm typecheck` | PASS | `tsc --noEmit` sin errores |
| `pnpm test:run` | PASS | 4 archivos, 18 pruebas |
| `pnpm build` | PASS | Build de producción con todas las rutas |
| E2E de producción | PASS | 22/22, incluida accesibilidad con axe (WCAG 2.2 AA) |
| E2E tras la ronda | PASS | 22/22 con fixture renovado; el escaneo espera las animaciones finitas (axe medía un globo al 80 % de opacidad: 4,33:1) |
| Rejilla y fechas de administración | PASS | Medido a 1440 (4 y 3 columnas), 912 (2 + tercera a todo el ancho) y 390 (1 columna, fecha bajo el título) |
| Detector Impeccable | PASS | Sin hallazgos en `src/app`, `src/modules` y `src/components` |
| Capturas de revisión | PASS | Portada, catálogo, ficha, panel por rol, bandeja, perfil, admin, ayuda |
| Respaldo de imagen | PASS | URL forzada a `404`; el bloque muestra «Sin foto disponible» |

#### Limitaciones

- El mosaico de la galería y la hoja inferior de los modales son decisiones de
  CSS; no se probaron en dispositivos físicos de gama baja.
- El panel de administración sigue usando datos de demostración para las series
  temporales; no hay analítica de producción.
- La intención de cuenta se lee del perfil; una cuenta que cambia de intención ve el
  panel nuevo al recargar, no en vivo.
- Siguen fuera de alcance el chat único por usuario y el indicador «escribiendo…» por
  las razones registradas en FRONT-009.

### 2026-12-14 - FRONT-011 Buscador compartido, badge de revisión, lectura de gráficas y portada

- Tipo: `fix`, `feat`.
- Dominio: Frontend completo (`apps/web`): público, paneles y administración.
- Responsable: Área D3 (frontend y experiencia).
- Referencia: rama `feat/front-009-panel-notificaciones`, PR #8.
- Estado: Integrado en el árbol de trabajo; validado localmente.

#### Objetivo

Corregir el fondo del badge «En revisión», completar la experiencia del buscador
compartido (estado de búsqueda, botón X con foco, sugerencias resaltadas, debounce y
búsqueda sin tildes), ajustar las gráficas para leer datos y mejorar la portada.

#### Mediciones previas y resultado

| Elemento | Antes | Después |
| --- | --- | --- |
| Badge «En revisión» en `/admin` | Columna de estado de 20 %: la celda quedaba en ~67 px y el chip de 75 px se desbordaba | Columnas 46/26/28: la celda útil mide 86 px a 912 px y 119 px a 1440; el chip cabe y el fondo cubre todo el texto |
| Filtro de sector sin tildes | `medano` devolvía 0 y `cesar conto` devolvía 0 | `medano` devuelve 2 y `cesar conto` devuelve 3 (igual que con tilde); `SectorInput` filtra sin distinguir tildes |
| Búsqueda de texto en portada | El hero solo ofrecía sector, tipo, precio y habitaciones | El hero incluye el buscador de texto compartido con sugerencias; enviado con Enter encuentra `medano` (2 resultados) |
| Búsqueda en el navbar | Sin estado de espera ni resaltado de coincidencias | Borde activo, spinner con `aria-busy`, un solo request tras 250 ms de pausa (medido: 1 request al escribir «cesar conto»), X que borra y conserva el foco, coincidencias resaltadas sin distinguir tildes |
| Gráfica del panel | Sin rango de fechas, escala ni comparación | Rango «Del 8 de dic – 14 de dic», delta con signo y flecha frente a los 7 días anteriores, eje con máximo y cero, tooltips con día y cifra |
| Gráfica de administración | Variación sin dirección ni porcentaje, sin eje | Flechas y signo por dirección, porcentaje cuando hay periodo anterior, rango «desde/hasta» en el encabezado y eje con máximo/cero; la tabla de cifras por fecha se mantiene |
| Portada | 5 destacados en 5 columnas (huérfana visual a 1440), sin lectura de precios, pasos sin numerar | 6 destacados en 3×2 / 2×3 / 1 columna, chips de sectores táctiles, bloque «Precio de arriendo por barrio» con mediana, precio mínimo y conteo, pasos numerados |

#### Cambios realizados

- `lib/highlight.ts` + pruebas: `foldText` y `highlightSegments` normalizan tildes y
  mayúsculas y devuelven el texto en tramos marcados sobre la grafía original
  (`medano` resalta «Médano»).
- `components/search/search-box.tsx`: buscador cliente reutilizable (input con rol
  combobox, popup de sugerencias, navegación con flechas, caché por consulta, debounce
  de 250 ms con `AbortController`, botón X que devuelve el foco, `aria-busy` y spinner).
  Lo usan `NavbarSearch` (catálogo y ficha) y el hero de `SearchFields` (`full=false`).
- `components/search/sector-input.tsx`: filtro del autocomplete y resaltado sin tildes.
- `modules/properties/service.ts`: comparación de barrio sin tildes en SQL
  (`translate`) y en Prisma (nombres reales del barrio); `listNeighborhoodPrices`
  calcula mediana y mínimo por barrio con la oferta pública; `countPublicProperties`.
- `modules/dashboard/activity.ts` y `app/panel/page.tsx`: reporte de actividad con
  rango de fechas, total del periodo anterior y tooltips por día.
- `modules/admin/analytics.ts`, `analytics-view.tsx` y `dashboard-view.tsx`: rango del
  periodo, variación con dirección y porcentaje, eje del gráfico y tooltips formateados.
- `app/page.tsx` y `app/public.css`: buscador de texto en el hero, chips de sectores,
  rejilla de 6 destacados sin huérfanas, sección de precios por barrio y numeración de
  pasos; estilos del buscador compartido y del badge de administración.
- `app/dashboard.css`: estilos de rango, delta, eje y gráfico de actividad del panel.
- `app/admin.css`: columnas de la tabla de resumen (46/26/28), variación por dirección
  y eje del gráfico de administración.

#### Validación

| Verificación | Resultado | Evidencia |
| --- | --- | --- |
| `pnpm lint` | PASS | Sin errores ni advertencias |
| `pnpm typecheck` | PASS | `tsc --noEmit` sin errores |
| `pnpm test:run` | PASS | 5 archivos, 22 pruebas (incluye `highlight.test.ts`) |
| `pnpm build` | PASS | Build de producción con todas las rutas |
| E2E de producción | PASS | 22/22 con fixture renovado; axe WCAG 2.2 AA sin violaciones |
| Revisión visual | PASS | Portada, catálogo, panel y administración a 1440, 912 y 390; sin desbordamiento horizontal; badge «En revisión» contenido en su celda |
| Buscador | PASS | Un request tras escribir sin pausa; sugerencias resaltadas; X borra y devuelve el foco; sector `medano` encuentra «Médano» |
| Detector Impeccable | PASS | Sin hallazgos en `src/app`, `src/modules`, `src/components` y `src/lib` |

#### Limitaciones

- No existe historial de precios en el esquema: la portada muestra la mediana y el
  precio mínimo actuales por barrio, no una serie temporal inventada.
- La búsqueda sin tildes de barrio resuelve los nombres distintos de una consulta
  exacta; para coincidencias parciales de barrio se usa la búsqueda de texto.
- El chat único por usuario y el indicador «escribiendo…» siguen fuera de alcance.

### 2026-12-15 - FRONT-012 Portada de la vivienda en las sugerencias del buscador

- Tipo: `feat`.
- Dominio: Frontend completo (`apps/web`): buscador compartido de portada y catálogo.
- Responsable: Área D3 (frontend y experiencia).
- Referencia: rama `feat/front-009-panel-notificaciones`, PR #8.
- Estado: Integrado en el árbol de trabajo; validado localmente.

#### Objetivo

Al escribir en el buscador, las sugerencias mostraban solo título, barrio y precio.
Reconocer una vivienda por su foto es más rápido que leer el título, así que cada
sugerencia incorpora la portada que ya usa la tarjeta del catálogo.

#### Mediciones

| Elemento | Antes | Después |
| --- | --- | --- |
| Sugerencias con foto | 0 de 5 | 5 de 5; la miniatura mide 44 px y la imagen se sirve a 44 px (`sizes="44px"`) |
| Alto del popup en la portada a 390 px | 318 px útiles para 324 px de contenido: la última fila quedaba cortada | `max-height` del hero a `min(22rem, 55vh)`: 324 px útiles para 324 px de contenido, sin recorte |
| Popup en el navbar a 390 px | 322 px útiles | 322 px útiles; las cinco filas caben |
| Desbordamiento horizontal | — | Ninguno a 1440, 912 y 390 |
| Plan de la consulta de sugerencias | — | `EXPLAIN ANALYZE`: `SubPlan` con `loops=5` (una por sugerencia) e `Index Scan` sobre `property_media_propertyId_position_idx`; ejecución 0,14 ms con 31 viviendas |

#### Cambios realizados

- `modules/properties/service.ts`: la consulta de sugerencias resuelve la portada con
  una subconsulta sobre `property_media` ordenada por `position`, en la proyección
  final. Medido con `EXPLAIN ANALYZE`: la subconsulta se ejecuta 5 veces, una por
  fila devuelta, tanto en la proyección como dentro del CTE (PostgreSQL lo inlinea);
  se deja en la proyección para no depender de ese inline y no propagar la columna
  por `inventory` y `matches`.
- `modules/properties/search-terms.ts`: `PropertySuggestion` añade `coverUrl`.
- `components/search/search-box.tsx`: cada opción muestra una miniatura de 44 px con
  `next/image`; pasa por `verifiedPhoto`, así que solo se pinta una imagen autorizada
  y, si no hay foto o falla la carga, aparece un icono de casa sobre fondo neutro. La
  miniatura es decorativa (`aria-hidden`, `alt=""`) porque el título ya nombra la
  vivienda.
- `app/public.css`: estilos de `.nav-suggestion-thumb` (44 px, esquinas redondeadas,
  `object-fit: cover`), `.nav-suggestion-copy` con `flex: 1 1 auto` para que el texto
  ocupe el espacio libre y el alto del popup del hero a `22rem`.

#### Validación

| Verificación | Resultado | Evidencia |
| --- | --- | --- |
| `pnpm lint` | PASS | Sin errores ni advertencias |
| `pnpm typecheck` | PASS | `tsc --noEmit` sin errores |
| `pnpm test:run` | PASS | 5 archivos, 22 pruebas |
| `pnpm build` | PASS | Build de producción |
| E2E de producción | PASS | 22/22 con fixture renovado |
| axe con el popup abierto | PASS | 0 violaciones |
| Teclado | PASS | Flechas recorren las cinco sugerencias con la foto a la vista |
| Revisión visual | PASS | Portada y catálogo a 1440, 912 y 390; cinco filas visibles sin recorte |

#### Limitaciones

- Solo se muestra la portada: la galería completa pertenece a la ficha.
- Las fotos cargadas por el anunciante viajan como data URL y no pasan por el
  optimizador; para eso existe el límite de 2,5 MB de `verifiedPhoto`.
- La miniatura se resuelve con la misma URL que la tarjeta, no con un derivado de
  menor tamaño guardado en la base.

### 2026-12-17 - FRONT-013 Portada sin precios por barrio, tarjetas proporcionadas, perfil público del anunciante y ubicación con mapa

- Tipo: `feat`, `fix`.
- Dominio: Frontend completo (`apps/web`): portada, ficha, perfil del anunciante y formulario de publicación.
- Responsable: Área D3 (frontend y experiencia).
- Referencia: rama `feat/front-009-panel-notificaciones`, PR #8.
- Estado: Integrado en el árbol de trabajo; validado localmente.

#### Objetivo

Cerrar cuatro hallazgos de la revisión visual: la portada mostraba una sección de
precios por barrio que el producto decidió retirar, las tarjetas de «Viviendas
recientes» se veían estiradas, el anunciante no tenía perfil público al que llegar y
la ficha no ofrecía ninguna forma de abrir la ubicación en un mapa. Publicar tampoco
permitía marcar el sector sobre un mapa.

#### Mediciones

| Elemento                                 | Antes                                       | Después                                                                                             |
| ---------------------------------------- | ------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| Portada: «Precio de arriendo por barrio» | Sección presente con 5 filas, nota y enlace | Retirada del DOM; `listNeighborhoodPrices` y sus estilos eliminados                                 |
| Portada: portada de la tarjeta a 1440 px | 441 × 114 px (3,88:1); tarjeta de 250 px    | 441 × 276 px (16:10); tarjeta de 413 px                                                             |
| Portada: portada de la tarjeta a 912 px  | 420 × 114 px (3,7:1)                        | 420 × 263 px (16:10)                                                                                |
| Portada: tarjeta horizontal a 390 px     | 117 × 140 px                                | Sin cambios: 117 × 140 px (el cambio solo afecta a la rejilla ancha)                                |
| Perfil del anunciante                    | No existía                                  | `/anunciantes/[id]`: 16 viviendas de Inmobiliaria Pacífico, 12 más recientes con nota de total      |
| Mapa en el formulario                    | Sin selector                                | Leaflet + OSM; 10 teselas cargadas, pin escribiendo latitud/longitud                                |
| Enlace al mapa en la ficha               | No existía                                  | `https://www.google.com/maps/search/?api=1&query=lat,lng` con coordenadas redondeadas a 3 decimales |
| axe (ficha y perfil)                     | —                                           | 0 violaciones a 1440, 912 y 390                                                                     |
| Desbordamiento horizontal                | —                                           | 0 px en portada, ficha y perfil a 1440, 912 y 390                                                   |

#### Cambios realizados

- `app/page.tsx` y `public.css`: se retira la sección de precios por barrio con su nota,
  enlace y filas; se elimina `listNeighborhoodPrices` de `service.ts` (sin otros
  consumidores) y sus estilos.
- `public.css`: la portada de las tarjetas de la portada pasa de `2/1` con
  `max-height` a `16/10`, la misma proporción que el catálogo en su rejilla ancha.
- `app/anunciantes/[id]/page.tsx` y `getAdvertiserProfile`: perfil público con nombre,
  tipo de cuenta, verificación, presentación, ciudad/barrio, antigüedad, razón social
  (solo inmobiliarias) y sus viviendas activas. No expone correo, teléfono, NIT ni
  dirección comercial; si no tiene publicaciones visibles responde 404.
- `app/inmuebles/[slug]/page.tsx`: el bloque del anunciante es un enlace al perfil y,
  bajo «Canon mensual / Disponible», aparece «Ver ubicación en el mapa» con el sector
  aproximado. El avatar del bloque es decorativo para no duplicar el nombre en el
  nombre accesible del enlace.
- `components/forms/location-picker.tsx`: selector Leaflet cargado en cliente con
  teselas de OpenStreetMap (sin clave), pin arrastrable, «Usar mi ubicación» y
  «Quitar pin». La rueda no hace zoom para no secuestrar el desplazamiento y la
  coordenada viaja en dos campos ocultos.
- `packages/contracts/src/properties.ts`: `latitude`/`longitude` opcionales con
  conversión desde cadena vacía y validación de rango; el esquema exige que ambas
  lleguen juntas.
- `modules/properties/actions.ts`, `property-form.tsx` y la página de edición:
  persisten y precargan las coordenadas.
- `prisma/seed.ts` y `prisma/seed-e2e.ts`: pines deterministas por barrio para que la
  vitrina y el fixture tengan ubicación.
- Dependencias: `leaflet` y `@types/leaflet` en `@mh/web`.
- Pruebas: `property-schema.test.ts` cubre pin válido, campos vacíos, una sola
  coordenada y rangos; E2E público recorre ficha → mapa → perfil del anunciante y axe
  mide también el perfil.

#### Validación

| Verificación      | Resultado | Evidencia                                                                 |
| ----------------- | --------- | ------------------------------------------------------------------------- |
| `pnpm lint`       | PASS      | Sin errores ni advertencias                                               |
| `pnpm typecheck`  | PASS      | `tsc --noEmit` sin errores                                                |
| `pnpm test:run`   | PASS      | 6 archivos, 26 pruebas                                                    |
| `pnpm build`      | PASS      | Build de producción                                                       |
| E2E de producción | PASS      | 23/23 con fixture renovado                                                |
| axe WCAG 2.2 AA   | PASS      | Portada, catálogo, ficha y perfil del anunciante sin violaciones          |
| Revisión visual   | PASS      | Portada, ficha, perfil y formulario a 1440, 912 y 390; sin desbordamiento |

#### Decisiones y limitaciones

- D-133: perfil público del anunciante en `/anunciantes/[id]` y pin del sector con
  Leaflet + OpenStreetMap; el enlace público al mapa redondea a tres decimales (~110 m)
  para no publicar la ubicación exacta (D-108).
- El perfil solo lista publicaciones visibles; un anunciante sin oferta activa no tiene
  perfil público.
- El mapa del formulario no busca direcciones por texto: se marca el punto sobre el
  mapa o con la ubicación del navegador.
- La ficha enlaza a Google Maps en una pestaña nueva; no incrusta un mapa para no
  cargar teselas de terceros en cada visita.

### 2026-12-17 - FRONT-015 Pulido del perfil público del anunciante: paginación, jerarquía y salida de error

#### Objetivo

Cerrar los hallazgos de la revisión UX/UI de `/anunciantes/[id]`: la nota «Mostramos
las 12 publicaciones más recientes» dejaba sin salida al resto de viviendas, el
encabezado competía en jerarquía con la sección y el avatar repetía el nombre del
anunciante en lectores de pantalla. También faltaba un estado de error propio y una
salida clara cuando el perfil no existe.

#### Mediciones

| Elemento                                             | Antes                                                                                         | Después                                                                                              |
| ---------------------------------------------------- | --------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Viviendas visibles (Pacífico / María Córdoba)        | 12 de 16 y 12 de 14, sin forma de ver el resto                                                | 12 + 4 y 12 + 2 con `?pagina=2` y ancla `#viviendas`; fixture E2E 12 + 1                             |
| Jerarquía tipográfica (1440 / 390 px)                | h1 32 px; h2 28,8 / 21,6 px                                                                   | h1 32 / 23,2 px; h2 24 / 19,5 px                                                                     |
| Avatar del perfil                                    | `role=img` con etiqueta «Avatar de Inmobiliaria Pacífico» que repetía el h1                   | Decorativo (`aria-hidden=true`, sin etiqueta)                                                        |
| Bloque de identidad                                  | Nombre, bio y stats sueltos sobre el fondo a 1397 px; stat «Viviendas en arriendo» redundante | Tarjeta con borde, radio y padding; datos solo con «Razón social»; total en el h2 «16 viviendas en arriendo» |
| Anunciante inexistente                               | 404 genérico «No encontramos esta página»                                                     | 404 con «Anunciante no disponible», «Explorar viviendas» e «Ir al inicio»                            |
| `?pagina=` inválido, repetido, vacío o fuera de rango | No existía                                                                                    | 307 a la URL canónica o a la última página; `?pagina=2` responde 200                                 |
| Peor caso (nombre, razón social y bio con URL larga) | Sin cobertura                                                                                 | 0 px de desbordamiento horizontal a 1440, 390 y 320 px                                               |
| axe y consola en el perfil                           | -                                                                                             | 0 violaciones (página 1 y 2); sin errores de consola                                                 |

#### Cambios realizados

- `modules/properties/service.ts`: `getAdvertiserProfile(id, page)` pagina de 12 en 12
  (`ADVERTISER_PAGE_SIZE`), devuelve `page` y `pageCount` y conserva el orden por fecha
  de publicación y las mismas reglas de visibilidad y privacidad.
- `app/anunciantes/[id]/page.tsx`: valida `pagina` con el mismo criterio que el catálogo,
  redirige con 307 a la URL canónica cuando no aplica y carga perfil y sesión en
  paralelo. Sustituye la nota de truncado por `Pagination` con ancla `#viviendas`,
  elimina el stat redundante, titula la sección con el total («16 viviendas en
  arriendo»), usa avatar decorativo y `PublicCards eagerFirst`. Los metadatos de la
  página 2 incluyen su propio título y canonical.
- `app/experience.css`: tarjeta de identidad sobre `surface-card`, badges, metadatos
  con iconos, bio con `overflow-wrap: anywhere`, fila de razón social, escala del h2
  de sección y separación de la paginación.
- `app/anunciantes/[id]/not-found.tsx` y `error.tsx`: estados propios del segmento con
  acciones claras («Explorar viviendas», «Ir al inicio», «Volver a intentar»).
- `prisma/seed-e2e.ts` y `e2e/public.spec.ts`: el fixture suma 12 publicaciones para
  superar la página de 12; la prueba pública recorre paginación, página fuera de
  rango, parámetro inválido, 404 y enlace de salida al catálogo.
- Se descartó añadir `loading.tsx`: con el header que espera la sesión no se muestra
  en navegación cliente y, al iniciar el streaming, convierte el 404 y los 307 en
  respuestas 200 con `noindex`/meta refresh. Se midió antes de retirarlo y se
  conservaron los códigos HTTP reales.

#### Validación

| Verificación      | Resultado | Evidencia                                                               |
| ----------------- | --------- | ----------------------------------------------------------------------- |
| `pnpm lint`       | PASS      | Sin errores ni advertencias                                             |
| `pnpm typecheck`  | PASS      | `tsc --noEmit` sin errores                                              |
| `pnpm test:run`   | PASS      | 6 archivos, 26 pruebas                                                  |
| `pnpm build`      | PASS      | Build de producción                                                     |
| E2E de producción | PASS      | 24/24 con fixture renovado                                              |
| axe WCAG 2.2 AA   | PASS      | Perfil y página 2 sin violaciones; 0 errores de consola en la auditoría |
| Revisión visual   | PASS      | 1440, 912 y 390; peor caso a 390 y 320 sin desbordamiento                |

#### Decisiones y limitaciones

- Se actualiza D-133: el perfil pagina sus viviendas activas de 12 en 12 con `?pagina=`
  y responde 404 real cuando el anunciante no existe o no tiene oferta visible.
- El perfil sigue sin exponer teléfono, correo, NIT ni dirección comercial; la
  ubicación pública es solo ciudad/barrio.

## 5. Pendientes conocidos (sin registrar como terminados)



- Bloqueos entre usuarios (modelo `Block`) y controles antiabuso adicionales.
- Rate limiting, cabeceras de seguridad y antiabuso.
- Analítica avanzada, monetización y arrendamientos/contratos.
- PWA, SEO técnico y E2E automatizados ya implementados en FRONT-003; quedan
  optimizaciones de rendimiento con datos de campo (RUM) y pruebas en dispositivos
  reales.
- Migración incremental del dominio del frontend hacia `apps/api` (NestJS).
- Estrategia de tiempo real para la mensajería (servicio gestionado o alojamiento compatible).
- Asignación nominal de responsables y `.github/CODEOWNERS`.
