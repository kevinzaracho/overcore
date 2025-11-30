# Guía de desarrollo local

## Prerrequisitos

- Node.js >= **24.11.1** (usa `nvm use 24.11.1` para evitar inconsistencias).
- npm >= **11.6.2**.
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

- `apps/server` siempre devuelve `Access-Control-Allow-Credentials: true`, así que `CORS_ALLOWED_ORIGINS` debe enumerar explícitamente los orígenes que van a consumir cookies. Para desarrollo incluí `https://localhost:5200`; en producción añadí `https://mantine-studio.kevinzaracho.com` (y cualquier dominio alternativo si sirve el dashboard desde otra URL).
- En modo dev, el helper de cookies usa `SameSite=None` + `Secure=false` para que los navegadores acepten cookies entre diferentes puertos/dominos locales. Si preferís otra combinación podés sobrescribir `COOKIE_SAMESITE`/`COOKIE_SECURE`.
- En producción, los defaults pasan a `SameSite=Lax` + `Secure=true` y podés compartir el cookie entre subdominios con `COOKIE_DOMAIN=.kevinzaracho.com`. Sólo cambiá a `SameSite=None` si de verdad usás dominios distintos (y recordá mantener `Secure=true`).
- El borrado de cookies (logout, sesiones expiradas) reutiliza exactamente los mismos atributos, así que no necesitás hacks del lado del cliente.

## Scripts útiles por workspace

### Raíz (Turborepo)

| Script | Descripción |
| --- | --- |
| `npm run dev` | Ejecuta `dev` en todos los workspaces relevantes (client+server). |
| `npm run build` | Build de producción (respeta dependencias). |
| `npm run lint` | Verificación de tipos y lint de cada paquete. |
| `npm run dev:client` / `dev:server` | Ejecuta sólo uno de los pipelines. |
| `npm run clean` | Elimina todos los `node_modules` del monorepo. |

### apps/client

| Script | Descripción |
| --- | --- |
| `npm run dev` | Servidor Vite con HTTPS, hosteado en `VITE_DEV_HOST` (default `localhost`). |
| `npm run build` | `tsc -b` + `vite build`. Genera `dist/` listo para ser servido como estático por Coolify. |
| `npm run generate-licenses` | Genera `src/generated/licenses.json` usando `license-checker`. Se ejecuta automáticamente en `predev`/`prebuild`. |
| `npm run lint` | ESLint 9 + TypeScript. |

### apps/server

| Script | Descripción |
| --- | --- |
| `npm run dev` | `tsx watch server.ts` con recarga en caliente. |
| `npm run start` | Ejecuta el server una sola vez (producción). |
| `npm run generate` | `prisma generate`. Necesario cada vez que cambie el schema. |
| `npm run migrate` | `prisma migrate dev`. Usa `DATABASE_URL`. |
| `npm run seed` | Corre `prisma/seed.ts`. Requiere que existan buckets de MinIO. |
| `npm run build` / `lint` | `tsc --noEmit` como verificación estricta. |

## Flujo recomendado de trabajo

1. Actualizá o creá esquemas/tipos en `packages/shared`. Publicá los cambios consumiendo el alias `@shared/*`.
2. Sincronizá el backend (`npm run dev:server`) para exponer las rutas necesarias.
3. Levantá el cliente (`npm run dev:client`). Si usás un host personalizado, añadilo a `/etc/hosts` apuntando al loopback.
4. Validá estados persistentes en MinIO y Postgres. Prisma gestiona las migraciones; evitá editar directamente la DB.

## Troubleshooting rápido

| Problema | Solución |
| --- | --- |
| `Missing required environment variable` | Revisá `docs/environment.md` y asegurate de cargar el `.env` antes de correr `npm run dev`. |
| `self signed certificate` al conectar con Postgres | Ajustá `DATABASE_ALLOW_SELF_SIGNED_CERT=true`. |
| Vite no arranca en 5200 | Revisá que el puerto esté libre y que el certificado exista; también confirmá la entrada de hosts. |
| MinIO buckets inexistentes | La inicialización automática crea los buckets listados en `MINIO_BUCKETS`. Revisá logs del server si falla. |
| Licencias desactualizadas | Ejecutá `npm run --workspace=@mantine-studio/client generate-licenses`. |
