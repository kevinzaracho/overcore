# Guía de despliegue

Coolify se encarga del build y del hosting desde su interfaz; no usamos Dockerfiles ni nginx custom. Cada workspace del monorepo se configura como una aplicación independiente apuntando a la misma rama.

## Flujo general en Coolify

1. Conectar el repositorio vía GitHub App y seleccionar la rama `main`.
2. Crear dos recursos **Application** (uno para `apps/server` y otro para `apps/client`).
3. Definir comandos de instalación/build/start directamente desde la UI.
4. Cargar variables de entorno en cada aplicación (Coolify las cifra automáticamente).
5. Activar **Auto Deploy** para recibir nuevos builds en cada push.

---

## Backend (`apps/server`)

| Campo | Valor sugerido |
| --- | --- |
| Tipo | Node.js Application |
| Working directory | `/` (raíz del repo) |
| Install command | `npm install` |
| Build command | `npm run lint --filter=@mantine-studio/server` *(opcional, valida tipos)* |
| Start command | `npm run start --workspace=@mantine-studio/server` |
| Puerto | `3000` |
| Healthcheck | `/api/health` (si la ruta existe) |

### Hooks recomendados

Usá el hook de “pre-deploy” para garantizar que Prisma esté sincronizado antes de cada release:

```bash
cd apps/server
npx prisma migrate deploy
npx prisma generate
```

### Variables necesarias

Todas las descritas en `docs/environment.md`, especialmente `DATABASE_URL`, `MINIO_*`, `SMTP_*`, `PORT`, `CORS_ALLOWED_ORIGINS`, `NODE_ENV`.

---

## Frontend (`apps/client`)

| Campo | Valor sugerido |
| --- | --- |
| Tipo | Static Site (Node buildpack) |
| Working directory | `/` |
| Install command | `npm install` |
| Build command | `npm run build --workspace=@mantine-studio/client` |
| Output directory | `apps/client/dist` |
| Puerto | `80` (Coolify sirve estáticos por defecto) |

### Variables necesarias

- `VITE_API_URL` apuntando al dominio/puerto del backend.
- Cualquier otra variable `VITE_*` que requiera el frontend.

Coolify expone el directorio generado y crea el servidor estático automáticamente; solo asigná el dominio en la pestaña “Domains”.

---

## CI/CD y secretos

- Activá **Auto Deploy** para que cada push construya y publique ambos servicios.
- Usá la sección “Environment Variables” para guardar secretos cifrados (por app).
- Si necesitás ejecutar comandos administrativos (por ejemplo, `npm run seed`), utilizá la acción “Run Command” directamente desde Coolify apuntando al workspace correspondiente.

---

## Checklist previo a producción

- `npm run lint` pasa sin errores.
- `npm run build --workspace=@mantine-studio/client` genera `dist/` sin advertencias.
- Prisma migrations están aplicadas (`prisma migrate deploy`).
- Buckets declarados en `MINIO_BUCKETS` existen o pueden crearse automáticamente.
- Dominios, certificados y variables están configurados en Coolify.
