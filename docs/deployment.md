# Guía de despliegue

Este proyecto usa **Docker Compose** para el build y deploy en Coolify. Un solo deploy levanta los 3 servicios (client, server, preview) con un único webhook de GitHub.

## Arquitectura

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    Coolify - 1 Service Stack                             │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌───────────────┐   │
│  │   landing   │  │   client    │  │   preview   │  │    server     │   │
│  │ (marketing) │  │  (app SPA)  │  │  (preview)  │  │    (API)      │   │
│  │ nginx:alpine│  │ nginx:alpine│  │ nginx:alpine│  │ node:24-slim  │   │
│  │  Port: 80   │  │  Port: 80   │  │  Port: 80   │  │  Port: 3000   │   │
│  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘  └───────┬───────┘   │
│         │                │                │                  │           │
│         ▼                ▼                ▼                  ▼           │
│  overcore.dev     app.overcore.dev  preview.overcore.dev  api.overcore  │
│                                                             .dev        │
│                                                                          │
│                            ┌──────────────┐                              │
│                            │  PostgreSQL  │                              │
│                            │    MinIO     │                              │
│                            └──────────────┘                              │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## Configuración en Coolify

### 1. Crear nuevo recurso

1. Ve a tu proyecto en Coolify
2. Click "Add Resource" → "Docker Compose"
3. Selecciona tu repositorio de GitHub
4. Rama: `main`
5. Docker Compose Location: `docker-compose.yml` (default)

### 2. Configurar dominios

Después del primer deploy, en la pestaña de cada servicio asigna el dominio:

| Servicio | Dominio | Puerto interno |
|----------|---------|----------------|
| `landing` | `https://overcore.dev` | 80 |
| `client` | `https://app.overcore.dev` | 80 |
| `server` | `https://api.overcore.dev:3000` | 3000 |
| `preview` | `https://preview.overcore.dev` | 80 |

> **Nota**: En el dominio del server, el `:3000` le dice a Coolify a qué puerto interno del container enviar el tráfico. Externamente sigue siendo puerto 443 (HTTPS).

---

## Variables de entorno

Todas las variables se configuran en **un solo lugar** en Coolify (Environment Variables del stack).

### Lista completa (copiar/pegar en Coolify)

```env
# =============================================================================
# CORE
# =============================================================================
NODE_ENV=production
PORT=3000
SERVER_HOST=0.0.0.0
PUBLIC_SERVER_HOST=your-api-domain.com

# =============================================================================
# DATABASE
# =============================================================================
DATABASE_URL=postgres://user:password@host:5432/dbname
DATABASE_SSL=false
DATABASE_ALLOW_SELF_SIGNED_CERT=true

# =============================================================================
# CORS & COOKIES
# =============================================================================
CORS_ALLOWED_ORIGINS=https://your-app.com,https://your-preview.com
COOKIE_DOMAIN=.yourdomain.com
COOKIE_SECURE=true
COOKIE_SAMESITE=None
SESSION_COOKIE_DOMAIN=.yourdomain.com
EASY_SIGNIN_COOKIE_DOMAIN=.yourdomain.com

# =============================================================================
# MINIO (S3 Storage)
# =============================================================================
MINIO_ENDPOINT=your-minio.com
MINIO_PORT=443
MINIO_USE_SSL=true
MINIO_ACCESS_KEY=your-access-key
MINIO_SECRET_KEY=your-secret-key
MINIO_BUCKETS=avatar
MINIO_CONNECT_DELAY_MS=2000
MINIO_CONNECT_RETRIES=5

# =============================================================================
# SMTP (Email)
# =============================================================================
SMTP_HOST=smtp.example.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=your-smtp-user
SMTP_PASS=your-smtp-password
SMTP_FROM=no-reply@yourdomain.com

# =============================================================================
# FRONTEND BUILD ARGS (se pasan al build de Vite)
# =============================================================================
VITE_API_URL=https://api.overcore.dev
VITE_PREVIEW_URL=https://preview.overcore.dev
VITE_APP_URL=https://app.overcore.dev
```

---

## Diferencias: Build-time vs Runtime

| Tipo | Cuándo se usa | Ejemplos |
|------|---------------|----------|
| **Runtime** | Cuando el container arranca | `DATABASE_URL`, `SMTP_*`, `MINIO_*` |
| **Build-time** | Cuando se hace `docker build` | `VITE_API_URL`, `VITE_PREVIEW_URL` |

Las variables `VITE_*` se "hornean" en el bundle JavaScript durante el build. Por eso están en `build.args` en el compose.

---

## Flujo de deploy

```
Push a main
    │
    ▼
1 webhook de GitHub
    │
    ▼
Coolify clona el repo (1 vez)
    │
    ▼
Docker Compose build
    ├── server  (Dockerfile)
    ├── client  (Dockerfile + VITE_* args)
    ├── preview (Dockerfile + VITE_* args)
    └── landing (Dockerfile + VITE_APP_URL)
    │
    ▼
Deploy 4 containers
    │
    ▼
Healthchecks pasan
    │
    ▼
✅ Live
```

---

## Healthchecks

- **Server**: `curl -f http://localhost:3000/api/health`
- **Client**: `wget --spider http://localhost:80/`
- **Preview**: `wget --spider http://localhost:80/`
- **Landing**: `wget --spider http://localhost:80/`

---

## Checklist previo a producción

- [ ] Variables de entorno configuradas en Coolify
- [ ] Dominios asignados a cada servicio con SSL
- [ ] Base de datos PostgreSQL accesible
- [ ] MinIO accesible
- [ ] CORS incluye ambos dominios (client + preview)
- [ ] Auto Deploy activado para la rama `main`

---

## Migración desde setup anterior (2 apps separadas)

1. Borrar las 2 apps existentes en Coolify (client y server)
2. Crear un nuevo recurso "Docker Compose"
3. Conectar al repo de GitHub
4. Copiar/pegar las variables de entorno
5. Deploy
6. Asignar dominios a cada servicio
7. Esperar a que pasen los healthchecks
8. ✅ Listo
