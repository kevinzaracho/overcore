# Guía de desarrollo local

## Prerrequisitos

- Node.js >= **24.11.1** (usa `nvm use 24.11.1` para evitar inconsistencias).
- pnpm >= **10**.
- PostgreSQL accesible (local o nube) y credenciales para la cadena `DATABASE_URL`.
- Instancia MinIO/S3 con credenciales (local o remota) accesible desde tu entorno.
- Certificados TLS de desarrollo wildcard para tu dominio local (ej. `*.localhost.test`) guardados en `apps/client/certs/` y `apps/server/certs/`.

> Sugerencia: generar certificados con [mkcert](https://github.com/FiloSottile/mkcert) y copiarlos como `dev-cert.pem` y `dev-key.pem`, o apuntar `VITE_DEV_HTTPS_CERT/KEY` y `DEV_TLS_CERT_PATH/KEY_PATH` a los archivos que prefieras.

## Configuración inicial

1. Copiá las variables de entorno descritas en `docs/environment.md` dentro de `apps/server/.env` (y, opcionalmente, en `.env` raíz si usás `direnv`).
2. Instalá dependencias desde la raíz del monorepo:

   ```bash
   npm install
   ```

3. Generá el cliente de Prisma y corré las migraciones:

   ```bash
   cd apps/server
   npm run generate
   npm run migrate
   npm run seed   # opcional, crea datos base
   cd ../..
   ```

4. Arrancá ambos servicios en paralelo:

   ```bash
   npm run dev
   ```

   - Cliente: https://localhost:5200 (o el host definido en `VITE_DEV_HOST`).
   - API: https://localhost:3000 (usa HTTPS en dev porque el server carga los certs locales configurados en `DEV_TLS_CERT_PATH/KEY_PATH`).

## CORS y cookies

- `apps/server` siempre devuelve `Access-Control-Allow-Credentials: true`, así que `CORS_ALLOWED_ORIGINS` debe enumerar explícitamente los orígenes que van a consumir cookies. Para desarrollo incluí `https://localhost:5200`; en producción añadí `https://overcore.dev` (y cualquier dominio alternativo si sirve el dashboard desde otra URL).
- En modo dev, el helper de cookies usa `SameSite=None` + `Secure=false` para que los navegadores acepten cookies entre diferentes puertos/dominos locales. Si preferís otra combinación podés sobrescribir `COOKIE_SAMESITE`/`COOKIE_SECURE`.
- En producción, los defaults pasan a `SameSite=Lax` + `Secure=true` y podés compartir el cookie entre subdominios con `COOKIE_DOMAIN=.kevinzaracho.com`. Sólo cambiá a `SameSite=None` si de verdad usás dominios distintos (y recordá mantener `Secure=true`).
- El borrado de cookies (logout, sesiones expiradas) reutiliza exactamente los mismos atributos, así que no necesitás hacks del lado del cliente.

## Scripts útiles por workspace

### Raíz (Turborepo)

| Script | Descripción |
| --- | --- |
| `pnpm run dev` | Ejecuta `dev` en todos los workspaces relevantes (client+server). |
| `pnpm run build` | Build de producción (respeta dependencias). |
| `pnpm run lint` | Verificación de tipos y lint de cada paquete. |
| `pnpm run dev:client` / `dev:server` | Ejecuta sólo uno de los pipelines. |
| `pnpm run clean` | Elimina todos los `node_modules` del monorepo. |

### apps/client

| Script | Descripción |
| --- | --- |
| `pnpm run dev` | Servidor Vite con HTTPS, hosteado en `VITE_DEV_HOST` (default `localhost`). |
| `pnpm run build` | `tsc -b` + `vite build`. Genera `dist/` listo para ser servido como estático por Coolify. |
| `pnpm run generate-licenses` | Genera `src/generated/licenses.json` usando `license-checker`. Se ejecuta automáticamente en `predev`/`prebuild`. |
| `pnpm run lint` | ESLint 9 + TypeScript. |

### apps/server

| Script | Descripción |
| --- | --- |
| `pnpm run dev` | `tsx watch server.ts` con recarga en caliente. |
| `pnpm run start` | Ejecuta el server una sola vez (producción). |
| `pnpm run generate` | `prisma generate`. Necesario cada vez que cambie el schema. |
| `pnpm run migrate` | `prisma migrate dev`. Usa `DATABASE_URL`. |
| `pnpm run seed` | Corre `prisma/seed.ts`. Requiere que existan buckets de MinIO. |
| `pnpm run build` / `lint` | `tsc --noEmit` como verificación estricta. |

## Flujo recomendado de trabajo

1. Actualizá o creá esquemas/tipos en `packages/shared`. Publicá los cambios consumiendo el alias `@shared/*`.
2. Sincronizá el backend (`pnpm run dev:server`) para exponer las rutas necesarias.
3. Levantá el cliente (`pnpm run dev:client`). Si usás un host personalizado, añadilo a `/etc/hosts` apuntando al loopback.
4. Validá estados persistentes en MinIO y Postgres. Prisma gestiona las migraciones; evitá editar directamente la DB.

## Troubleshooting rápido

| Problema | Solución |
| --- | --- |
| `Missing required environment variable` | Revisá `docs/environment.md` y asegurate de cargar el `.env` antes de correr `pnpm run dev`. |
| `self signed certificate` al conectar con Postgres | Ajustá `DATABASE_ALLOW_SELF_SIGNED_CERT=true`. |
| Vite no arranca en 5200 | Revisá que el puerto esté libre y que el certificado exista; también confirmá la entrada de hosts. |
| MinIO buckets inexistentes | La inicialización automática crea los buckets listados en `MINIO_BUCKETS`. Revisá logs del server si falla. |
| Licencias desactualizadas | Ejecutá `pnpm run --filter @overcore/client generate-licenses`. |
