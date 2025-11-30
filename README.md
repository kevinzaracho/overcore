# Mantine Studio - Monorepo

Monorepo profesional construido con [Turborepo](https://turborepo.org) para el desarrollo de Mantine Studio. Incluye frontend React, backend Node/Prisma y paquetes compartidos con tipos y esquemas Zod.

## 📋 Índice rápido

- [Stack principal](#-stack-principal)
- [Estructura del proyecto](#-estructura-del-proyecto)
- [Inicio rápido](#-inicio-rápido)
- [Scripts por workspace](#-scripts-por-workspace)
- [TypeScript](#-configuración-de-typescript)
- [Deploy](#-deploy-en-coolify)
- [Troubleshooting](#-troubleshooting)
- [Documentación extendida](#-documentación-extendida)

## 🧱 Stack principal

| Capa | Tecnologías |
| --- | --- |
| Apps | React 19 + Vite 7 + Mantine 8 + React Query · Node 24 + TSX + Prisma 5/7 |
| Infra | Turborepo 2 · npm workspaces · TypeScript 5.9 |
| Integraciones | PostgreSQL · MinIO/S3 · SMTP · Traefik/Caddy vía Coolify |

## 📁 Estructura del Proyecto

```
mantine-studio/
├── apps/
│   ├── client/          # Frontend React + Vite + Mantine + Monaco
│   └── server/          # Backend Node.js + Prisma
├── packages/
│   └── shared/          # Código compartido (tipos, Zod schemas, helpers)
├── package.json         # Root package con workspaces
├── turbo.json           # Configuración de Turborepo
├── tsconfig.json        # TypeScript config raíz
└── README.md
```

## 🚀 Inicio Rápido

### Requisitos Previos

- Node.js >= 24.11.1
- npm >= 11.6.2

### Instalación

```bash
# Desde la raíz del monorepo
npm install
```

### Desarrollo

```bash
# Ejecutar todo en paralelo (client + server)
npm run dev

# Solo client
npm run dev:client

# Solo server
npm run dev:server
```

### Build

```bash
# Build de todas las apps
npm run build

# Build individual
npm run build:client
npm run build:server
```

### Linting

```bash
npm run lint
```

## 🧪 Scripts por workspace

| Scope | Comandos clave |
| --- | --- |
| Raíz | `npm run dev`, `npm run build`, `npm run lint`, `npm run dev:client`, `npm run dev:server`, `npm run clean` |
| `apps/client` | `npm run dev`, `npm run build`, `npm run generate-licenses`, `npm run lint`, `npm run preview` |
| `apps/server` | `npm run dev`, `npm run start`, `npm run generate`, `npm run migrate`, `npm run seed`, `npm run lint` |

> Los scripts están documentados en detalle en `docs/development.md`.

## 📦 Importar desde @shared

Tanto el client como el server pueden importar desde el paquete compartido:

```typescript
// Desde apps/client o apps/server
import { PACKAGE_NAME } from "@shared/index";
import { miEsquemaZod } from "@shared/schemas";
import { miHelper } from "@shared/helpers";
```

## 🔧 Configuración de Turborepo

El archivo `turbo.json` está configurado con:

- **Cache desactivado** (`cache: false`), ideal para VPS sencillas.
- **Pipelines** para `dev`, `build`, `lint`, `start`, `generate`, `migrate`.
- **Dependencias topológicas** para respetar el orden entre packages.

---

# 🔷 Configuración de TypeScript

## Arquitectura TypeScript del Monorepo

El monorepo usa una **única versión de TypeScript** instalada en la raíz. Todas las apps y packages extienden de `tsconfig.json` raíz.

```
tsconfig.json (raíz)
├── apps/server/tsconfig.json  ← Extiende de raíz (Node.js)
├── apps/client/tsconfig.json  ← Extiende de raíz (React/Vite)
│   ├── tsconfig.app.json      ← Para código React
│   └── tsconfig.node.json     ← Para vite.config.ts
└── packages/shared/tsconfig.json ← Extiende de raíz
```

## Configuración Base (tsconfig.json raíz)

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "node",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "resolveJsonModule": true,
    "baseUrl": ".",
    "paths": {
      "@shared/*": ["packages/shared/src/*"]
    }
  }
}
```

## Path Alias @shared/*

El alias `@shared/*` permite importar código compartido desde cualquier app:

```typescript
// ✅ Desde apps/client/src/archivo.ts
import { miTipo } from "@shared/types";
import { miSchema } from "@shared/schemas";

// ✅ Desde apps/server/archivo.ts
import { miHelper } from "@shared/helpers";
```

### Cómo funciona

1. `tsconfig.json` raíz define `baseUrl` + `paths`.
2. Cada app extiende y ajusta rutas relativas a su carpeta.
3. Vite (client) y tsx (server) respetan los mismos paths.

## Extender la configuración

Para agregar un nuevo package que extienda del tsconfig raíz:

```json
// packages/nuevo-package/tsconfig.json
{
  "extends": "../../tsconfig.json",
  "compilerOptions": {
    "rootDir": "./src",
    "outDir": "./dist"
  },
  "include": ["src/**/*"]
}
```

## Verificar TypeScript

```bash
# Verificar tipos en todo el monorepo
npm run lint

# Verificar tipos solo en server
npm run lint --filter=@mantine-studio/server

# Verificar tipos solo en client
npm run lint --filter=@mantine-studio/client
```

---

# 🚢 Deploy en Coolify

Coolify se configura enteramente desde la UI, sin Dockerfiles ni nginx personalizados. Cada workspace (client/server) se publica como aplicación independiente y comparte el mismo repositorio.

> La guía extendida vive en `docs/deployment.md`. Aquí queda el resumen operativo.

## Requisitos en Coolify

1. Crear un recurso **Application** por cada workspace.
2. Conectar el repo mediante la GitHub App y elegir la rama `main`.
3. Activar **Auto Deploy** si querés que cada push genere un build.

---

## 📦 Backend (`apps/server`)

- **Tipo**: Node.js Application.
- **Working directory**: raíz del repo (`/`).
- **Install command**: `npm install`.
- **Build command** (opcional): `npm run lint --filter=@mantine-studio/server`.
- **Start command**: `npm run start --workspace=@mantine-studio/server`.
- **Puerto expuesto**: `3000` (healthcheck opcional `/api/health`).
- **Variables**: todas las listadas en `docs/environment.md`.
- **Predeploy recomendado** (hook antes de levantar el server):

  ```bash
  cd apps/server
  npx prisma migrate deploy
  npx prisma generate
  ```

Coolify instala dependencias, corre el build (si corresponde) y finalmente ejecuta el start command.

---

## 🌐 Frontend (`apps/client`)

- **Tipo**: Static Site (Node buildpack).
- **Working directory**: raíz (`/`).
- **Install command**: `npm install`.
- **Build command**: `npm run build --workspace=@mantine-studio/client`.
- **Output directory**: `apps/client/dist`.
- **Variables**: definir `VITE_API_URL` (y cualquier otra `VITE_*`).
- **Hosting**: asigná dominios desde la UI; Coolify sirve automáticamente el contenido estático.

---

## 🔀 Configuración de Traefik/Caddy en Coolify

Coolify maneja automáticamente Traefik o Caddy. Solo necesitás:

1. Configurar el dominio en la interfaz.
2. Habilitar HTTPS (Let's Encrypt automático).
3. Ajustar labels solo si necesitás reglas personalizadas.

---

## 🔄 CI/CD con GitHub

Coolify detecta automáticamente los pushes a tu rama configurada. Para cada push:

1. Clona el repositorio.
2. Ejecuta los comandos configurados (install/build/start).
3. Publica la nueva versión y espera a que pase el healthcheck.

Configuración recomendada:

- **Auto Deploy** activado.
- **Branch**: `main` o `production`.
- **Build on Push** habilitado.
- Variables cargadas como secrets en cada aplicación.

---

## 📋 Comandos Útiles

```bash
# Limpiar node_modules
npm run clean

# Verificar estructura del workspace
npm ls --workspaces

# Ejecutar comando en un workspace específico
npm run dev --workspace=@mantine-studio/client

# Prisma commands (desde apps/server)
cd apps/server
npx prisma generate
npx prisma migrate dev
npx prisma studio
```

---

## 🏗️ Agregar Nuevos Packages

1. Crear carpeta en `packages/nuevo-paquete`.
2. Crear `package.json` con `name: "@mantine-studio/nuevo-paquete"`.
3. Agregar dependencia en las apps que lo necesiten.
4. Configurar paths en los `tsconfig.json` correspondientes.

---

## 📝 Notas Importantes

- **Cache desactivado**: `turbo.json` define `cache: false` en todos los tasks para evitar inconsistencias en VPS.
- **Workspaces de npm**: se usa npm puro (sin pnpm ni yarn).
- **TypeScript paths**: `@shared/*` apunta a `packages/shared/src/*`.
- **Prisma**: permanece dentro de `apps/server` (no se comparte).

---

## 🐛 Troubleshooting

### Error: Cannot find module `@shared/...`

1. Ejecutar `npm install` desde la raíz.
2. Verificar paths en los `tsconfig.json` particulares.
3. Confirmar que `@mantine-studio/shared` está declarado como dependencia.

### Error en Coolify: Build failed

1. Revisar que los comandos (install/build/start) coincidan con los descritos arriba.
2. Verificar que el working directory sea la raíz del repo (`/`).
3. Revisar los logs de Coolify para identificar el script exacto que falló.

### Error: Prisma client not generated

```bash
cd apps/server
npx prisma generate
```

---

## 📚 Documentación extendida

- `docs/overview.md`: visión general, dependencias y flujo dentro del monorepo.
- `docs/development.md`: guía de entorno local, scripts y troubleshooting.
- `docs/environment.md`: referencia centralizada de variables de entorno (server/client).
- `docs/deployment.md`: deploy paso a paso configurado desde la UI de Coolify.

Mantener estas notas al día facilita el onboarding y reduce la duplicidad dentro del README.
