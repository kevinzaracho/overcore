# Variables de entorno

Todas las variables de entorno del proyecto se definen en un **único archivo `.env`** en la **raíz del monorepo**. No hay archivos `.env` individuales por app.

```bash
# Setup inicial
cp .env.example .env
# Editá .env con tus valores reales
```

El archivo `.env.example` en la raíz contiene todas las variables con valores de ejemplo. Todas las apps y scripts cargan este `.env` explícitamente apuntando al root.

> Recordá reiniciar los dev servers cada vez que modifiques variables.

## Backend (`apps/server`)

| Variable | Obligatoria | Descripción / Default |
| --- | --- | --- |
| `DATABASE_URL` | ✅ | Cadena PostgreSQL completa (`postgres://user:pass@host:port/db`). |
| `DATABASE_SSL` | ❌ | `true` por defecto. Desactivalo si tu DB no usa SSL. |
| `DATABASE_ALLOW_SELF_SIGNED_CERT` | ❌ | `false` por defecto. Poné `true` si usás certificados autofirmados. |
| `PORT` | ❌ | Puerto HTTP/HTTPS (default `3000`). |
| `SERVER_HOST` | ❌ | Interface donde se vincula el server (default `0.0.0.0`). |
| `PUBLIC_SERVER_HOST` | ❌ | Hostname que se muestra en logs/URLs base (default `localhost`). |
| `CORS_ALLOWED_ORIGINS` | ❌ | Lista separada por comas. Default `http://localhost:5200`. Usar `*` para permitir todos. |
| `MINIO_ENDPOINT` | ✅ | Host o IP del servidor MinIO/S3 (sin protocolo). |
| `MINIO_PORT` | ❌ | Puerto numérico. Default `443`. |
| `MINIO_USE_SSL` | ❌ | `true` por defecto. Cambiar a `false` para conexiones HTTP. |
| `MINIO_ACCESS_KEY` | ✅ | Access key de MinIO. |
| `MINIO_SECRET_KEY` | ✅ | Secret key de MinIO. |
| `MINIO_BUCKETS` | ✅ | Lista separada por comas de buckets que se crearán/verificarán al iniciar. |
| `MINIO_CONNECT_RETRIES` | ❌ | Reintentos para conectar (default `5`). |
| `MINIO_CONNECT_DELAY_MS` | ❌ | Milisegundos entre reintentos (default `2000`). |
| `SMTP_HOST` | ✅ | Servidor SMTP. |
| `SMTP_PORT` | ✅ | Puerto SMTP numérico. |
| `SMTP_SECURE` | ❌ | `false` por defecto. Poné `true` para TLS/SSL explícito. |
| `SMTP_USER` | ✅ | Usuario SMTP. |
| `SMTP_PASS` | ✅ | Password SMTP. |
| `SMTP_FROM` | ✅ | Dirección `from` (puede incluir nombre) usada por los correos salientes. |
| `NODE_ENV` | ❌ | Define si el server arranca en modo HTTPS (`development`) o HTTP (`production`). |
| `DEV_TLS_CERT_PATH` | ❌ | Ruta al certificado PEM usado en modo dev (default `./certs/dev-cert.pem`). |
| `DEV_TLS_KEY_PATH` | ❌ | Ruta a la clave PEM usada en modo dev (default `./certs/dev-key.pem`). |

### Cookies (opcional)

| Variable | Obligatoria | Descripción / Default |
| --- | --- | --- |
| `COOKIE_DOMAIN` | ❌ | Dominio base a usar al emitir cookies (ej. `.kevinzaracho.com`). Si se omite, se usa el host actual. |
| `COOKIE_PATH` | ❌ | Ruta para todas las cookies (default `/`). |
| `COOKIE_SAMESITE` | ❌ | Valor por defecto para SameSite (`None` en dev, `Lax` en prod). |
| `COOKIE_SECURE` | ❌ | `true` en prod, `false` en dev. Debe estar en `true` si usás `SameSite=None`. |
| `SESSION_COOKIE_NAME` | ❌ | Nombre del cookie de sesión (default `session`). |
| `SESSION_COOKIE_DOMAIN` | ❌ | Dominio específico para la sesión (hereda `COOKIE_DOMAIN`). |
| `SESSION_COOKIE_SAMESITE` | ❌ | Valor `SameSite` sólo para la sesión (hereda `COOKIE_SAMESITE`). |
| `SESSION_COOKIE_SECURE` | ❌ | Fuerza `Secure` sólo para la sesión (hereda `COOKIE_SECURE`). |
| `EASY_SIGNIN_COOKIE_NAME` | ❌ | Nombre del cookie de “easy sign-in” (default `easySignIn`). |
| `EASY_SIGNIN_COOKIE_DOMAIN` | ❌ | Dominio para el cookie de “easy sign-in`. |
| `EASY_SIGNIN_COOKIE_SAMESITE` | ❌ | Valor `SameSite` para el cookie de “easy sign-in”. |
| `EASY_SIGNIN_COOKIE_SECURE` | ❌ | Bandera `Secure` para el cookie de “easy sign-in”. |

### Ejemplo `.env` del server

```env
DATABASE_URL=postgres://user:pass@localhost:5432/mantine
DATABASE_SSL=false
DATABASE_ALLOW_SELF_SIGNED_CERT=true
PORT=3000
SERVER_HOST=0.0.0.0
PUBLIC_SERVER_HOST=api.overcore.test
CORS_ALLOWED_ORIGINS=https://overcore.dev,https://localhost:5200
MINIO_ENDPOINT=localhost
MINIO_PORT=9000
MINIO_USE_SSL=false
MINIO_ACCESS_KEY=minio
MINIO_SECRET_KEY=minio123
MINIO_BUCKETS=assets,avatars
SMTP_HOST=mailhog
SMTP_PORT=1025
SMTP_SECURE=false
SMTP_USER=demo
SMTP_PASS=demo
SMTP_FROM="Overcore" <no-reply@overcore.dev>
COOKIE_DOMAIN=.kevinzaracho.com
COOKIE_SAMESITE=Lax
COOKIE_SECURE=true
SESSION_COOKIE_DOMAIN=.kevinzaracho.com
EASY_SIGNIN_COOKIE_DOMAIN=.kevinzaracho.com
DEV_TLS_CERT_PATH=./certs/dev-cert.pem
DEV_TLS_KEY_PATH=./certs/dev-key.pem
```

## Frontend (`apps/client`)

| Variable | Obligatoria | Descripción |
| --- | --- | --- |
| `VITE_API_URL` | ✅ | URL base del backend (incluye protocolo). Ej.: `https://localhost:3000`. |
| `VITE_DEV_HOST` | ❌ | Hostname que usará Vite en modo dev (default `localhost`). |
| `VITE_DEV_PORT` | ❌ | Puerto del dev server (default `5200`). |
| `VITE_DEV_ORIGIN` | ❌ | Origin público (útil cuando usás HTTPS + hostname custom). |
| `VITE_DEV_HTTPS_CERT` | ❌ | Ruta al cert PEM usado por Vite en dev. |
| `VITE_DEV_HTTPS_KEY` | ❌ | Ruta a la key PEM correspondiente. |

Crear `apps/client/.env` con:

```env
VITE_API_URL=https://api.overcore.dev
VITE_DEV_HOST=app.overcore.test
VITE_DEV_PORT=5200
VITE_DEV_ORIGIN=https://app.overcore.test:5200
VITE_DEV_HTTPS_CERT=./certs/_wildcard.overcore.test.pem
VITE_DEV_HTTPS_KEY=./certs/_wildcard.overcore.test-key.pem
```

> Recordá reiniciar Vite cada vez que modifiques variables `VITE_*`.
