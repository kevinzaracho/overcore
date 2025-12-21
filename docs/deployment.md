# Guía de despliegue

Este proyecto usa **Dockerfiles** para el build y deploy en Coolify. Cada app del monorepo tiene su propio Dockerfile optimizado para producción.

## Arquitectura

```
┌─────────────────────────────────────────────────────────────┐
│                         Coolify                              │
├─────────────────────────────────────────────────────────────┤
│  ┌─────────────────────┐    ┌─────────────────────────────┐ │
│  │   overcore           │    │   overcore-api              │ │
│  │      (client)       │    │       (server)              │ │
│  │  nginx:alpine       │    │  node:24-bookworm-slim      │ │
│  │  Port: 80           │    │  Port: 3000                 │ │
│  └─────────────────────┘    └─────────────────────────────┘ │
│           │                            │                     │
│           └────────────┬───────────────┘                     │
│                        ▼                                     │
│                    PostgreSQL                                │
│                    MinIO (S3)                                │
└─────────────────────────────────────────────────────────────┘
```

---

## Configuración en Coolify

### Backend (`apps/server`)

| Campo | Valor |
| --- | --- |
| **Build Pack** | Dockerfile |
| **Dockerfile Location** | `apps/server/Dockerfile` |
| **Docker Build Context** | `.` (raíz del repositorio) |
| **Ports Exposes** | `3000` |

> **IMPORTANTE**: El Build Context debe ser la raíz del repo (`.`) porque es un monorepo con workspaces compartidos.

### Frontend (`apps/client`)

| Campo | Valor |
| --- | --- |
| **Build Pack** | Dockerfile |
| **Dockerfile Location** | `apps/client/Dockerfile` |
| **Docker Build Context** | `.` (raíz del repositorio) |
| **Ports Exposes** | `80` |

---

## Variables de entorno

### Server (obligatorias)

```env
NODE_ENV=production
PORT=3000
DATABASE_URL=postgres://user:pass@host:5432/db
CORS_ALLOWED_ORIGINS=https://tu-dominio-frontend.com
SESSION_COOKIE_DOMAIN=.tudominio.com
COOKIE_DOMAIN=.tudominio.com
COOKIE_SECURE=true
COOKIE_SAMESITE=None
```

### Server (MinIO - para avatares)

```env
MINIO_ENDPOINT=tu-minio.com
MINIO_PORT=443
MINIO_USE_SSL=true
MINIO_ACCESS_KEY=xxx
MINIO_SECRET_KEY=xxx
MINIO_BUCKETS=avatar
```

### Server (SMTP - para emails)

```env
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=xxx
SMTP_PASS=xxx
SMTP_FROM=App Name <no-reply@example.com>
```

### Client

```env
VITE_API_URL=https://tu-api.com
```

---

## Flujo de build

### Server

1. **Stage 1 (builder)**: Imagen `node:24-bookworm` con todas las dependencias de build
   - Instala libvips-dev, python3, make, g++, pkg-config
   - Ejecuta `npm ci` (compila sharp desde source para CPUs sin SSE4.2)
   - Genera el cliente Prisma

2. **Stage 2 (production)**: Imagen `node:24-bookworm-slim` mínima
   - Solo runtime: libvips42, openssl, curl
   - Copia node_modules compilados del builder
   - Ejecuta migrations al iniciar (`prisma migrate deploy`)

### Client

1. **Stage 1 (builder)**: Imagen `node:24-bookworm`
   - Ejecuta `npm ci`
   - Build con Vite (`npm run build`)

2. **Stage 2 (production)**: Imagen `nginx:alpine`
   - Copia archivos estáticos
   - Configuración SPA (todas las rutas → index.html)
   - Compresión gzip, headers de cache

---

## Healthchecks

- **Server**: `curl -f http://localhost:3000/api/auth/check`
- **Client**: `wget --spider http://localhost:80/`

---

## Checklist previo a producción

- [ ] Variables de entorno configuradas en Coolify
- [ ] Dominios asignados con SSL (Coolify lo maneja automáticamente)
- [ ] Base de datos PostgreSQL accesible
- [ ] MinIO accesible (si usás avatares)
- [ ] `npm run lint` pasa sin errores
- [ ] Auto Deploy activado para la rama `main`
