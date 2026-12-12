# Entrega continua de `apps/web`

El frontend se valida con dos workflows y se publica en Vercel con un tercero.

| Workflow     | Disparador                                  | Qué hace                                                                 |
| ------------ | ------------------------------------------- | ------------------------------------------------------------------------ |
| `CI`         | push a `main` y pull requests               | lint, tipos, pruebas unitarias y build                                   |
| `E2E`        | pull requests y ejecución manual            | build de producción, PostgreSQL y Playwright con axe                     |
| `Deploy web` | `CI` en `main` en verde, o ejecución manual | `vercel pull`, `vercel build --prod` y `vercel deploy --prebuilt --prod` |

El despliegue automático espera a que `CI` termine bien en `main`. Si faltan
las credenciales, el workflow termina en verde con un aviso en el resumen: no
rompe la rama por una configuración pendiente.

## Configuración única en Vercel

1. Crear un proyecto para `apps/web` y vincular el repositorio.
2. En **Settings → Build and Deployment → Root Directory**, indicar `apps/web`.
   La opción **Include source files outside of the Root Directory** debe quedar
   activa para que el build vea `packages/contracts` y `packages/database`.
3. Definir en **Settings → Environment Variables** las variables de producción:
   `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL` y
   `NEXT_PUBLIC_APP_URL`. La base debe ser la de Neon y las URLs, el dominio
   público.
4. Si se usa el workflow de GitHub Actions, desactivar **Automatically expose
   System Environment Variables** no es necesario, pero sí evitar que la
   integración de Git y el workflow desplieguen dos veces: o se usa la
   integración de Vercel para previews y el workflow solo para producción, o se
   desactiva el deploy automático de Git para `main`.

## Secretos de GitHub Actions

Crear los tres secretos en **Settings → Secrets and variables → Actions**:

| Secreto             | Origen                                                          |
| ------------------- | --------------------------------------------------------------- |
| `VERCEL_TOKEN`      | Vercel → Account Settings → Tokens                              |
| `VERCEL_ORG_ID`     | `.vercel/project.json` tras `vercel link` o la URL del proyecto |
| `VERCEL_PROJECT_ID` | `.vercel/project.json` tras `vercel link` o la URL del proyecto |

El job `deploy` usa el environment `production`; si se configuran reglas de
aprobación en ese environment, el despliegue espera la aprobación humana.

## Migraciones

El workflow **no** aplica migraciones. `pnpm db:deploy` modifica la base de
producción y debe ejecutarse como paso deliberado, con respaldo previo y
ventana de mantenimiento si la migración es destructiva:

```bash
DATABASE_URL="postgresql://…" pnpm db:deploy
```

El build de Vercel no debe sembrar datos ni ejecutar `db:seed`.

## Previews y rollback

- Para previews por pull request, la vía recomendada es la integración Git de
  Vercel (cada PR obtiene su URL). El workflow de Actions publica solo
  producción para no duplicar despliegues.
- Para revertir, abrir el proyecto en Vercel, elegir el despliegue anterior en
  **Deployments** y usar **Promote to Production**. No se reescribe la rama.
- Si un build falla por variables de entorno, `vercel pull` no las inventa:
  revisar que estén definidas para el entorno `Production` en Vercel.
