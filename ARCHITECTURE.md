# Overcore · Architecture

## High-Level Overview

Overcore is a **Turborepo monorepo** with pnpm workspaces. All code is TypeScript, targeting Node 24+.

```
overcore/
├── apps/
│   ├── client/       # React 19 + Vite 7 SPA (theme editor, page builder)
│   ├── server/       # Node.js HTTP API (REST/JSON, Prisma, MinIO)
│   ├── auth/         # Standalone auth UI (React + Vite)
│   ├── landing/      # Marketing landing page (React + Vite)
│   ├── preview/      # Embeddable theme preview app
│   └── docs/         # Docusaurus documentation site
├── packages/
│   ├── shared/       # Shared types, Zod schemas, roles, constants
│   ├── brand/        # Brand assets and logos
│   ├── fonts/        # Font loading utilities
│   ├── renderer/     # Page node renderer
│   ├── templates/    # Project/page templates
│   └── examples/     # Example themes and pages
├── docs/             # Markdown documentation
└── scripts/          # Build and release scripts
```

## Architecture Layers

### Frontend (`apps/client`)

- **Framework**: React 19 with Vite 7 (SWC), served as a static SPA.
- **UI Library**: Mantine 8 — the same library the product helps configure.
- **State**: Zustand for local/editor state, TanStack Query 5 for server state.
- **Routing**: React Router 7 with lazy-loaded routes.
- **Code Editor**: Monaco Editor for JSON/code views.
- **3D**: Three.js for visual effects on landing/showcase pages.
- **Feature structure**: `src/features/{auth,editor,pages,projects,examples,account,start}/` — each feature is self-contained with its own components, hooks, stores, and types.

### Backend (`apps/server`)

- **Runtime**: Node.js 24 with `tsx` for direct TypeScript execution (no build step in dev).
- **HTTP**: Native Node.js HTTP/HTTPS server (no Express/Fastify) with a custom file-based router (`server/router.ts`).
- **ORM**: Prisma 7 with `@prisma/adapter-pg` for PostgreSQL.
- **Storage**: MinIO (S3-compatible) for avatar and asset upload.
- **Email**: Nodemailer with configurable SMTP.
- **Auth**: Cookie-based sessions with bcrypt password hashing, rate limiting, session cache.
- **API Structure**: `api/{auth,projects,pages,user,preview,review,health,log,legal}/` — each folder contains route handlers.

### Shared Package (`packages/shared`)

- Zod schemas shared between client and server for request/response validation.
- TypeScript types (`PageNode`, `ProjectRole`, etc.).
- Role permission system (`roles.ts`).
- Shared constants and utility functions.

## Data Model (Simplified)

```
User ──< ProjectMembership >── Project ──< Theme
                                       ──< Page
User ──< Session
```

- **User**: email, username, hashed password, avatar.
- **Project**: name, currentTheme reference, members with roles (Owner/Editor/Viewer).
- **Theme**: name, full Mantine theme JSON object.
- **Page**: name, JSON node tree (`PageNode[]`).
- **Session**: token, device info, expiry.

## Key Design Decisions

1. **No framework for the API** — uses Node's native HTTP for minimal overhead and full control.
2. **File-based routing** — API route files map directly to URL paths.
3. **Shared Zod schemas** — single source of truth for validation on both client and server.
4. **Cookie-based auth** — simpler than JWT for same-domain SPA + API architecture.
5. **JSON node trees for pages** — pages are stored as serializable `PageNode[]` trees, not HTML/JSX.
6. **Turborepo pipeline** — `build` depends on `^build` to respect package topology.

## Infrastructure

- **Development**: `pnpm run dev` starts all apps via Turborepo.
- **Build**: `pnpm run build` produces static assets (client) and type-checks (server).
- **Database**: PostgreSQL with Prisma migrations.
- **Deployment**: Docker containers deployed via Coolify, nginx for static frontends.
- **CI**: Pre-commit hooks run lint checks.

## Key Conventions

- All imports from shared use `@shared/*` alias.
- Server path alias: `@/*` → `apps/server/*`.
- Component files use PascalCase, one component per file.
- Conventional Commits enforced: `feat(scope):`, `fix(scope):`, etc.
- Test files colocated next to source: `*.test.ts` / `*.test.tsx`.
