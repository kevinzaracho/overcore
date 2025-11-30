# Mantine Studio · Overview

Mantine Studio es un monorepo orientado a la construcción de experiencias UI avanzadas sobre Mantine v8. El repositorio concentra frontends, APIs y utilitarios compartidos para facilitar el trabajo en equipo, los despliegues y la gobernanza de dependencias.

## Capas del monorepo

| Carpeta | Descripción | Stack principal |
| --- | --- | --- |
| `apps/client` | Aplicación React + Vite que provee el editor de proyectos y el panel de administración. | React 19, Vite 7, Mantine 8, React Query 5, Monaco Editor, Three.js |
| `apps/server` | Backend HTTP stateless que expone rutas REST/JSON y utilitarios de autenticación. | Node 24, TSX runtime, Prisma 5/7 (adapter-pg), Zod |
| `packages/shared` | Tipos, esquemas Zod, utilidades y constantes compartidas entre client y server. | TypeScript, Zod |

## Dependencias y servicios externos

- **Base de datos**: PostgreSQL accesible vía `DATABASE_URL`. Soporta SSL y certificados autofirmados (configurables con `DATABASE_SSL` y `DATABASE_ALLOW_SELF_SIGNED_CERT`).
- **Almacenamiento de archivos**: MinIO/S3-compatible, inicializado automáticamente (requiere `MINIO_*`).
- **Entrega de correo**: SMTP configurable mediante `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`.
- **Infra básica**: Turborepo para orquestar scripts, npm workspaces, TypeScript 5.9 centralizado.

## Flujo de trabajo

1. Los paquetes compartidos exportan esquemas y helpers versionados que el client y el server consumen mediante el alias `@shared/*`.
2. La app cliente se sirve con Vite (modo dev en `https://localhost:5200` o el host definido por `VITE_DEV_HOST`) y Coolify la publica como sitio estático usando los artefactos de `dist/`.
3. El server corre como proceso Node/TSX administrado por Coolify, inicializando Prisma y MinIO antes de levantar el router basado en archivos (`apps/server/server/router.ts`).
4. Turborepo garantiza que comandos como `npm run dev`, `npm run build` y `npm run lint` respeten la topología de dependencias.

## Documentos relacionados

- `docs/development.md`: guía de entorno local, scripts y troubleshooting.
- `docs/environment.md`: referencia completa de variables de entorno por workspace.
- `docs/deployment.md`: pasos detallados para deployments con Coolify manejado desde la UI.
