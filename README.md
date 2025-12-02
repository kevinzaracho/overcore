<h1 align="center">Mantine Studio</h1>

<p align="center">
  <strong>A powerful visual design system for building Mantine themes and UI pages</strong>
</p>

<p align="center">
  <a href="#-features">Features</a> •
  <a href="#-quick-start">Quick Start</a> •
  <a href="#-architecture">Architecture</a> •
  <a href="#-development">Development</a> •
  <a href="#-deployment">Deployment</a>
</p>

---

## ✨ Features

### 🎨 Visual Theme Editor

Create and customize Mantine themes with a complete visual interface:

- **Colors**: Primary color, color scales, gradients, auto-contrast, luminance threshold
- **Typography**: Font families, headings, font sizes, line heights
- **Spacing & Sizing**: Scale system, spacing units, responsive breakpoints
- **Borders & Shadows**: Border radius, shadow presets
- **Interaction**: Focus ring styles, cursor types
- **Live Preview**: See changes instantly across all Mantine components

### 📄 Page Builder

Build UI pages with a drag-and-drop visual editor:

- **80+ Mantine Components**: All core components available (Box, Stack, Grid, Button, Card, etc.)
- **Tabler Icons Integration**: 4500+ icons ready to use
- **JSON-based Structure**: Pages stored as a tree of nodes with props and children
- **Real-time Rendering**: Visual canvas with node selection and outline
- **Inspector Panel**: Edit component props with type-safe controls

### 👥 Collaboration

Work together on design systems:

- **Projects**: Organize themes and pages into projects
- **Role-based Access**: Owner, Editor, Viewer roles with granular permissions
- **Multiple Themes per Project**: Create variations and switch between them
- **Session Management**: Multiple devices, easy sign-in via email link

### 🔐 Authentication System

Complete auth flow built-in:

- Email/password registration with confirmation codes
- Password recovery via email
- "Easy Sign-In" magic link authentication
- Session management with device info
- Avatar upload with automatic resizing

---

## 🛠 Tech Stack

| Layer              | Technologies                                                                 |
| ------------------ | ---------------------------------------------------------------------------- |
| **Frontend**       | React 19, Vite 7, Mantine 8, TanStack Query 5, React Router 7, Monaco Editor |
| **Backend**        | Node.js 24, Native HTTP Server, Prisma 7 ORM                                 |
| **Database**       | PostgreSQL                                                                   |
| **Storage**        | MinIO (S3-compatible) for avatars                                            |
| **Email**          | Nodemailer with SMTP                                                         |
| **Infrastructure** | Turborepo 2, npm workspaces, TypeScript 5.9                                  |

---

## 🚀 Quick Start

### Prerequisites

- Node.js >= 24
- npm >= 11
- PostgreSQL database
- MinIO or S3-compatible storage
- SMTP server for emails

### Installation

```bash
# Clone the repository
git clone https://github.com/kvnzrch/mantine-studio.git
cd mantine-studio

# Install all dependencies
npm install
```

### Environment Setup

Create `.env` files in `apps/server/` and `apps/client/`:

**Server (`apps/server/.env`):**

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/mantine_studio"

# Server
PORT=3000
SERVER_HOST=0.0.0.0
PUBLIC_SERVER_HOST=localhost
CORS_ALLOWED_ORIGINS=http://localhost:5200

# MinIO/S3
MINIO_ENDPOINT=your-minio-host
MINIO_PORT=443
MINIO_USE_SSL=true
MINIO_ACCESS_KEY=your-access-key
MINIO_SECRET_KEY=your-secret-key
MINIO_BUCKETS=avatar

# SMTP
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USER=your-email
SMTP_PASS=your-password
SMTP_SECURE=false
SMTP_FROM="Mantine Studio <noreply@example.com>"

# Cookies
COOKIES_DOMAIN=localhost
COOKIES_SECURE=false
```

**Client (`apps/client/.env`):**

```env
VITE_API_URL=http://localhost:3000
```

### Database Setup

```bash
cd apps/server

# Generate Prisma client
npx prisma generate

# Run migrations
npx prisma migrate dev

# (Optional) Seed database
npm run seed
```

### Development

```bash
# Run everything (client + server)
npm run dev

# Or run separately
npm run dev:client  # Frontend on http://localhost:5200
npm run dev:server  # Backend on http://localhost:3000
```

---

## 🏗 Architecture

```
mantine-studio/
├── apps/
│   ├── client/                 # React frontend
│   │   └── src/
│   │       ├── features/
│   │       │   ├── auth/       # Authentication UI
│   │       │   ├── editor/     # Theme & Page editors
│   │       │   │   ├── theme/  # Visual theme editor
│   │       │   │   └── page/   # Page builder canvas
│   │       │   ├── pages/      # Page management & rendering
│   │       │   ├── projects/   # Project management
│   │       │   ├── shell/      # App layout shell
│   │       │   └── examples/   # Component showcase
│   │       └── main.tsx
│   │
│   └── server/                 # Node.js backend
│       ├── api/                # REST API routes
│       │   ├── auth/           # Authentication endpoints
│       │   ├── projects/       # Project CRUD
│       │   ├── pages/          # Page CRUD
│       │   └── user/           # User management
│       ├── lib/                # Shared utilities
│       │   ├── auth.ts         # Session management
│       │   ├── prisma.ts       # Database client
│       │   ├── email.ts        # Email sending
│       │   └── minioClient.ts  # S3 storage
│       ├── prisma/
│       │   └── schema.prisma   # Database schema
│       └── server.ts           # HTTP server entry
│
└── packages/
    └── shared/                 # Shared code
        └── src/
            ├── schemas/        # Zod validation schemas
            ├── types/          # TypeScript types
            ├── roles.ts        # Permission system
            └── constants/      # Shared constants
```

### Data Model

```prisma
User
├── id, email, username, password, avatar
├── sessions[]        → Session tokens
└── projectMemberships[] → Project access

Project
├── id, name
├── currentTheme      → Active theme
├── themes[]          → All themes
├── pages[]           → UI pages
└── members[]         → User access

Theme
├── id, name
├── project           → Parent project
└── json              → Mantine theme object

Page
├── id, name
├── project           → Parent project
└── nodesJson         → Component tree (PageNode[])
```

### Page Node Structure

Pages are stored as a JSON tree of nodes:

```typescript
interface PageNode {
  id: string; // UUID
  type: string; // "Stack", "Button", "Card", etc.
  props?: Record<string, unknown>;
  children?: PageNode[];
  meta?: {
    locked?: boolean;
    label?: string;
  };
}
```

---

## 📚 API Reference

### Authentication

| Endpoint                    | Method | Description               |
| --------------------------- | ------ | ------------------------- |
| `/api/auth/sign-up`         | POST   | Register new user         |
| `/api/auth/sign-in`         | POST   | Login with email/password |
| `/api/auth/easysignin`      | POST   | Magic link authentication |
| `/api/auth/logout`          | POST   | End current session       |
| `/api/auth/check`           | GET    | Verify session            |
| `/api/auth/sessions`        | GET    | List active sessions      |
| `/api/auth/recovery`        | POST   | Request password reset    |
| `/api/auth/change-password` | POST   | Reset password with code  |

### Projects

| Endpoint                     | Method | Description          |
| ---------------------------- | ------ | -------------------- |
| `/api/projects/list`         | GET    | List user's projects |
| `/api/projects/new`          | POST   | Create project       |
| `/api/projects/details/[id]` | GET    | Get project details  |
| `/api/projects/rename/[id]`  | PATCH  | Rename project       |
| `/api/projects/delete/[id]`  | DELETE | Delete project       |
| `/api/projects/themes/[id]`  | GET    | List project themes  |

### Pages

| Endpoint                 | Method | Description           |
| ------------------------ | ------ | --------------------- |
| `/api/pages/list`        | POST   | List pages in project |
| `/api/pages/get/[id]`    | GET    | Get page with nodes   |
| `/api/pages/new`         | POST   | Create new page       |
| `/api/pages/update/[id]` | PATCH  | Update page content   |
| `/api/pages/delete/[id]` | DELETE | Delete page           |

### User

| Endpoint           | Method | Description               |
| ------------------ | ------ | ------------------------- |
| `/api/user/avatar` | POST   | Upload avatar (multipart) |

---

## 🔧 Development

### Scripts

| Command              | Description                               |
| -------------------- | ----------------------------------------- |
| `npm run dev`        | Run client and server in development mode |
| `npm run dev:client` | Run only the frontend                     |
| `npm run dev:server` | Run only the backend                      |
| `npm run build`      | Build all packages                        |
| `npm run lint`       | Type-check all packages                   |
| `npm run clean`      | Remove all node_modules                   |
| `npm run bump`       | Bump version across all packages          |

### Working with Prisma

```bash
cd apps/server

# Generate client after schema changes
npx prisma generate

# Create and apply migrations
npx prisma migrate dev --name your_migration_name

# Open Prisma Studio
npx prisma studio

# Reset database (careful!)
npx prisma migrate reset
```

### Adding Shared Code

The `@shared` package is available to both client and server:

```typescript
// Import in any app
import { PageNode, PageNodeSchema } from "@shared/schemas";
import { ProjectRole, getRolePermissions } from "@shared/roles";
```

### Path Aliases

| Alias          | Resolves to             |
| -------------- | ----------------------- |
| `@shared/*`    | `packages/shared/src/*` |
| `@/*` (server) | `apps/server/*`         |

---

## 🚢 Deployment

### Docker (Recommended)

Both apps include Dockerfiles optimized for production:

```bash
# Build server
docker build -t mantine-studio-server -f apps/server/Dockerfile .

# Build client (static files)
docker build -t mantine-studio-client -f apps/client/Dockerfile .
```

### Coolify

The project is configured for deployment on Coolify:

**Backend:**

- Type: Node.js Application
- Install: `npm install`
- Build: `npm run lint --filter=@mantine-studio/server`
- Start: `npm run start --workspace=@mantine-studio/server`
- Port: 3000

**Frontend:**

- Type: Static Site
- Build: `npm run build --workspace=@mantine-studio/client`
- Output: `apps/client/dist`

### Production Environment Variables

See `docs/environment.md` for the complete list of required variables.

Key differences from development:

- `NODE_ENV=production`
- `COOKIES_SECURE=true`
- `COOKIES_DOMAIN=yourdomain.com`
- Use HTTPS URLs for `CORS_ALLOWED_ORIGINS` and `VITE_API_URL`

---

## 🎨 Theme Editor Controls

The theme editor provides visual controls for all Mantine theme properties:

### Colors Section

- `white` / `black` - Base colors
- `colors` - Full color palette with shade editor
- `primaryColor` - Default theme color
- `primaryShade` - Default shade (0-9) for light/dark modes
- `autoContrast` - Automatic text contrast
- `luminanceThreshold` - Threshold for contrast calculation
- `defaultGradient` - Default gradient (from, to, deg)

### Typography Section

- `fontFamily` - Base font
- `fontFamilyMonospace` - Code font
- `headings.fontFamily` - Heading-specific font
- `headings.fontWeight` - Default heading weight
- `headings.textWrap` - Text wrapping behavior
- `headings.sizes` - H1-H6 font sizes and line heights

### Spacing & Sizing Section

- `scale` - Base spacing multiplier
- `spacing` - Named spacing values (xs, sm, md, lg, xl)
- `fontSizes` - Named font sizes
- `lineHeights` - Named line heights

### Borders & Shadows Section

- `radius` - Named border radius values
- `defaultRadius` - Default radius for components
- `shadows` - Named shadow values

### Breakpoints Section

- `breakpoints` - Responsive breakpoints (xs, sm, md, lg, xl)
- `respectReducedMotion` - Accessibility setting

### Interaction Section

- `focusRing` - Focus ring style (auto, always, never)
- `cursorType` - Button cursor style (default, pointer)

---

## 🔐 Role Permissions

| Permission           | Owner | Editor | Viewer |
| -------------------- | :---: | :----: | :----: |
| View project         |  ✅   |   ✅   |   ✅   |
| Edit themes          |  ✅   |   ✅   |   ❌   |
| Change current theme |  ✅   |   ✅   |   ❌   |
| Create/delete themes |  ✅   |   ❌   |   ❌   |
| Rename project       |  ✅   |   ❌   |   ❌   |
| Delete project       |  ✅   |   ❌   |   ❌   |
| Invite members       |  ✅   |   ❌   |   ❌   |

---

## 🐛 Troubleshooting

### "Cannot find module '@shared/...'"

```bash
npm install  # Run from root
```

### "Prisma client not generated"

```bash
cd apps/server && npx prisma generate
```

### "CORS error"

Check that `CORS_ALLOWED_ORIGINS` includes your frontend URL.

### "MinIO connection failed"

Verify MinIO credentials and ensure the bucket exists.

### "Session not persisting"

Check `COOKIES_DOMAIN` matches your domain and `COOKIES_SECURE` matches your protocol.

---

## 📖 Documentation

| Document              | Description                      |
| --------------------- | -------------------------------- |
| `docs/overview.md`    | High-level architecture overview |
| `docs/development.md` | Local development guide          |
| `docs/environment.md` | Environment variables reference  |
| `docs/deployment.md`  | Deployment instructions          |

---

## 📄 License

MIT © Kevin Zaracho

---

<p align="center">
  Built with ❤️ using <a href="https://mantine.dev">Mantine</a>
</p>
