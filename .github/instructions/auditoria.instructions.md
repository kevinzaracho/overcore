# 🔍 AUDITORÍA TÉCNICA COMPLETA - MANTINE STUDIO

---

## 1) VISIÓN GENERAL DEL PROYECTO

### ¿Qué es Mantine Studio?

**Mantine Studio** es una herramienta web para diseñar y gestionar **temas personalizados de Mantine** (la popular librería de componentes React). Permite:

- Crear **proyectos** (agrupaciones de temas, componentes y páginas).
- Diseñar **temas de Mantine** con un editor visual interactivo.
- Gestionar **miembros y roles** por proyecto (owner, editor, viewer).
- Previsualizar componentes con los temas aplicados en tiempo real.
- Sistema de autenticación completo con verificación por email, sesiones, y "Easy Sign-In".

### Arquitectura General

```
mantine-studio/ (Monorepo con Turborepo + npm workspaces)
├── apps/
│   ├── client/    → Frontend React 19 + Vite 7 + Mantine 8 + TanStack Query
│   └── server/    → Backend Node.js 24 + Prisma 7 + HTTP/HTTPS nativo
├── packages/
│   └── shared/    → Código compartido: tipos, schemas Zod, helpers de roles
├── docs/          → Documentación de desarrollo, entorno y deployment
└── [configs]      → turbo.json, tsconfig.json, package.json raíz
```

### Stack Tecnológico

| Capa | Tecnologías |
|------|-------------|
| **Frontend** | React 19, Vite 7, Mantine 8, TanStack Query 5, React Router 7, Monaco Editor, Framer Motion |
| **Backend** | Node.js 24, servidor HTTP/HTTPS nativo (sin framework), Prisma 7, bcrypt, nodemailer |
| **Base de Datos** | PostgreSQL |
| **Storage** | MinIO (S3-compatible) para avatares |
| **Build System** | Turborepo 2, npm workspaces, TypeScript 5.9 |
| **Deploy** | Docker + Coolify |

### Rol de Cada Carpeta

| Carpeta | Propósito |
|---------|-----------|
| `apps/client` | SPA React con el dashboard completo: auth, proyectos, editor de temas |
| `apps/server` | API REST con router file-based (estilo Next.js), auth con sesiones, CRUD de proyectos/temas |
| `packages/shared` | Schemas Zod reutilizables, tipos TypeScript, sistema de roles/permisos |
| `docs/` | Guías de desarrollo, variables de entorno, deployment |

---

## 2) BACKEND (SERVER)

### 2.1 Sistema de Routing

El backend usa un **router file-based custom** muy elegante (inspirado en Next.js):

```typescript
// apps/server/server/router.ts
export async function loadRoutes() {
  const files = walk(API_DIR);  // Busca archivos route.ts recursivamente
  // Convierte path a ruta: api/projects/[projectId]/route.ts → /api/projects/:projectId
}
```

**Patrón de endpoints:**
```
api/
├── auth/
│   ├── sign-in/route.ts      → POST /api/auth/sign-in
│   ├── sign-up/route.ts      → POST /api/auth/sign-up
│   ├── check/route.ts        → GET /api/auth/check
│   └── session/route.ts      → GET /api/auth/session
├── projects/
│   ├── new/route.ts          → POST /api/projects/new
│   ├── list/route.ts         → GET /api/projects/list
│   └── themes/edit/route.ts  → GET/PUT/DELETE /api/projects/themes/edit
```

**✅ Lo bueno:**
- Router minimalista y limpio, sin dependencias externas.
- Soporta parámetros dinámicos `[param]`.
- Cada archivo exporta handlers por método HTTP.

**⚠️ Lo mejorable:**
- No hay middleware chain (auth se repite en cada handler).
- Sin rate limiting ni protección contra brute force.
- No hay validación de Content-Type entrante.

### 2.2 Manejo de Requests/Responses

Hay un sistema de helpers muy consistente en `lib/response.ts`:

```typescript
export function success<T>(data: T, status: number = 200): Response;
export function error(message: string, status: number = 400): Response;
export function unauthorized(message?: string): Response;
export function validationError<T>(zodError: ZodError<T>): Response;
export function forbidden(message?: string): Response;
export function notFound(message?: string): Response;
```

**✅ Muy bien:**
- Respuestas JSON estandarizadas.
- Integración con Zod para errores de validación (`treeifyError`).

### 2.3 Sistema de Auth/Sessions

El auth está basado en **sesiones con cookies HTTP-only**:

```typescript
// lib/auth.ts
export async function getAuth(request: Request): Promise<AuthResult> {
  const cookies = parseCookies(request);
  const session = cookies.get(COOKIE_NAMES.session);
  
  // Busca sesión en DB, valida expiración
  const dbSession = await prisma.session.findUnique({ ... });
  if (dbSession.expiresAt < new Date()) {
    // Limpia sesión expirada
  }
  return { authenticated: true, userId: dbSession.userId, sessionToken };
}
```

**✅ Buenas decisiones:**
- HttpOnly cookies (protección XSS).
- Sesiones con expiración (7 días).
- Token aleatorio con `crypto.randomUUID()`.
- Limpieza automática de sesiones expiradas.

**⚠️ Problemas detectados:**
1. No hay rotación de tokens al refresh (se podría mejorar seguridad).
2. El hash de passwords usa bcrypt con 12 rounds (correcto), pero no hay política de password strength enforcement en backend.

### 2.4 Modelos de Datos (Prisma)

```prisma
model User {
  id             String   @id @default(cuid())
  username       String   @unique
  email          String   @unique
  password       String
  avatarFilename String?
  sessions       Session[]
  projectMemberships ProjectUserMember[]
}

model Project {
  id             String   @id @default(cuid())
  name           String
  currentTheme   Theme?   @relation("CurrentTheme")
  themes         Theme[]
  members        ProjectUserMember[]
}

model Theme {
  id        String   @id @default(cuid())
  name      String
  json      Json     // Configuración del tema Mantine
  project   Project
}

model ProjectUserMember {
  user      User
  project   Project
  role      String   // "owner", "editor", "viewer"
  @@unique([userId, projectId])
}
```

**✅ Lo bueno:**
- Modelo de membresías flexible con roles.
- Relación bidireccional proyecto-tema actual.
- Índices apropiados.

**⚠️ Lo mejorable:**
1. **`role` es un String libre** en vez de un ENUM de Prisma. Esto permite valores inválidos.
2. No hay soft-delete (los datos se borran permanentemente).
3. **Theme.json es JSON genérico** - no hay validación a nivel de DB.

### 2.5 Patrones Repetidos

**Patrón positivo (se repite bien):**
```typescript
export async function POST(request: Request) {
  const auth = await getAuth(request);
  if (!auth.authenticated) return unauthorized();
  
  const parsed = await parseBody(request, Schema);
  if (!parsed.success) return validationError(parsed.error);
  
  // Lógica de negocio...
  return success(data);
}
```

**Patrón problemático (código duplicado):**
```typescript
// Se repite en múltiples archivos
const theme = await prisma.theme.findUnique({...});
if (!theme) return notFound("Theme not found");
const isMember = await isMemberOfProject(auth.userId, theme.projectId);
if (!isMember) return notFound("Theme not found");
```

Este patrón debería estar en un helper `requireThemeAccess(auth, themeId)`.

### 2.6 Problemas de Seguridad

| Riesgo | Severidad | Descripción |
|--------|-----------|-------------|
| No hay rate limiting | 🔴 Alta | Endpoints de auth vulnerables a brute force |
| Sin validación de Content-Type | 🟡 Media | Se asume JSON sin verificar header |
| Logs exponen datos sensibles | 🟡 Media | `console.info("[request] ...")` puede loggear tokens |
| Error genérico expone info | 🟡 Media | `try { handler() } catch { return 500 }` no filtra errores |

---

## 3) FRONTEND (CLIENT)

### 3.1 Estructura General

```
src/features/
├── auth/           → Login, registro, recuperación, componentes de auth
├── account/        → Gestión de cuenta: avatar, password, sesiones
├── projects/       → CRUD proyectos, temas
├── editor/theme/   → Editor visual de temas Mantine
├── examples/       → Componentes de ejemplo para preview
├── mantine/        → Provider con tema dinámico
├── query/          → QueryClient de TanStack
├── routes/         → Definición de rutas
├── shell/          → Layout principal con sidebar
├── sidebar/        → Navegación lateral
├── fonts/          → Sistema de fuentes dinámicas
└── utils/          → Helpers varios
```

### 3.2 Patrón de Fetching

Usa **TanStack Query** de forma consistente:

```typescript
// Pattern que se repite
export function useQueryProjectDetails() {
  const { projectId } = useParams();
  
  const queryProjectDetails = useQuery({
    queryKey: ["project-details", projectId],
    queryFn: async ({ signal }) => {
      const response = await fetch(
        import.meta.env.VITE_API_URL + "/projects/details?projectId=" + projectId,
        { credentials: "include", signal }
      );
      const json = await response.json();
      if (!response.ok || isApiError(json)) throw new Error(getErrorMessage(json));
      return json as ProjectDetails;
    },
  });
  
  return { queryProjectDetails };
}
```

**✅ Lo bueno:**
- Uso consistente de `credentials: "include"` para cookies.
- Abort signals para cancelación.
- Type guards para errores (`isApiError`).

**⚠️ Lo mejorable:**
1. **No hay fetch wrapper centralizado**. El patrón `import.meta.env.VITE_API_URL + "..."` se repite 20+ veces.
2. No hay manejo de refresh de tokens.
3. Los errores de red no tienen retry automático configurado.

### 3.3 Editor de Temas

El editor visual de temas es el **core feature** y está bien estructurado:

```
editor/theme/
├── ThemeEditorSidebar.tsx    → Sidebar principal (~350 líneas)
├── ThemeEditorPanel.tsx      → Panel con secciones colapsables
├── ThemeEditorProvider.tsx   → Context para estado del editor
├── controls/                  → Controles individuales por categoría
│   ├── colors/               → ColorsControl, PrimaryColorControl, etc.
│   ├── typography/           → FontFamily, Headings, etc.
│   ├── spacing-sizing/       → Scale, Spacing, FontSizes
│   └── ...
└── components/               → DropdownInputColor, ModalEditJSON
```

**✅ Lo bueno:**
- Separación clara en secciones (colors, typography, etc.).
- Contexto para compartir estado.
- Secciones expandibles/colapsables.

**⚠️ Problemas:**
1. `ThemeEditorSidebar.tsx` tiene **348 líneas** - es un "God Component".
2. No hay debounce en updates de tema (cada cambio hace mutation inmediato).
3. El estado del formulario está acoplado al servidor (no hay draft local).

### 3.4 Componentes Problemáticos (God Components)

| Archivo | Líneas | Problema |
|---------|--------|----------|
| `ThemeEditorSidebar.tsx` | 348 | Mezcla layout, estado, queries, mutations |
| `examples-list.tsx` | 889 | Archivo gigante con todos los ejemplos |
| `ColorsControl.tsx` | 238 | Modal + lógica + UI todo junto |
| `AuthLogin.tsx` | 239 | Form + mutation + notifications |

### 3.5 Estado y Reactividad

**Estado local:** Uso correcto de `useState`/`useCallback` en componentes.

**Estado global:**
- TanStack Query para server state (correcto).
- No hay estado global de UI (no hay Zustand/Jotai).
- El tema se propaga via `MantineProvider` + Context.

**⚠️ Problema de performance:**
```typescript
// ProviderMantine.tsx
const finalTheme = useMemo(() => {
  if (!themeData) return DEFAULT_THEME;
  const baseTheme = createTheme({...});
  return mergeMantineTheme(DEFAULT_THEME, baseTheme);
}, [themeData, fontFamilies]);
```
Esto recalcula en cada cambio de tema. Con temas grandes puede ser lento.

---

## 4) SHARED / CÓDIGO COMPARTIDO

### 4.1 Contenido Actual

```typescript
// packages/shared/src/index.ts
export * from './schemas';  // Zod schemas
export * from './types';    // Interfaces TypeScript
export * from './roles';    // Sistema de permisos
```

**Schemas (bueno):**
```typescript
// schemas/auth.ts
export const LoginSchema = z.object({
  email: EmailSchema,
  password: PasswordSchema,
  easySignIn: z.boolean().optional(),
});

// schemas/mantine-theme.ts
export const MantineThemeOverrideSchema = z.object({
  focusRing: MantineFocusRingSchema.optional(),
  colors: MantineColorsSchema.optional(),
  // ... schema completo del tema
}).strict();
```

**✅ Muy bien:**
- Schemas de auth completos con validaciones (regex para password, etc.).
- Schema de MantineTheme muy detallado con validaciones por campo.

### 4.2 Problemas de Organización

1. **Tipos duplicados entre schemas y types:**
   ```typescript
   // types/projects.ts
   export interface ProjectDetails {...}
   
   // schemas/projects.ts
   export type NewProjectData = z.infer<typeof NewProjectSchema>;
   ```
   Hay confusión sobre qué usar.

2. **Falta extraer helpers:**
   - `formatRelativeDate()` está en `ListProjects.tsx` pero debería estar en shared.
   - `deepMerge` está en `utils/` del client.

3. **No hay constantes compartidas:**
   - Duraciones de sesión (7 días, 30 días) hardcodeadas en múltiples lugares.

### 4.3 Propuesta de Reorganización

```
packages/shared/src/
├── schemas/
│   ├── auth.ts
│   ├── projects.ts
│   └── mantine-theme.ts
├── types/
│   ├── api.ts           // ApiError, ApiSuccess
│   └── inferred.ts      // Re-export de z.infer de schemas
├── constants/
│   ├── durations.ts     // SESSION_DURATION, etc.
│   └── limits.ts        // MAX_PROJECT_NAME_LENGTH, etc.
├── roles/
│   ├── permissions.ts
│   └── guards.ts        // isOwner, canEdit
└── utils/
    ├── date.ts          // formatRelativeDate
    └── strings.ts       // truncate, capitalize
```

---

## 5) CALIDAD DEL CÓDIGO Y PATRONES

### 5.1 Funciones Demasiado Largas

| Archivo | Función/Componente | Líneas | Problema |
|---------|-------------------|--------|----------|
| `ThemeEditorSidebar.tsx` | componente | 348 | Mezcla concerns |
| `sign-in/route.ts` | `POST` | 172 | Múltiples flujos (login normal, easy sign-in) |
| `examples-list.tsx` | archivo | 889 | Debería ser generado o separado |
| `ColorsControl.tsx` | componente | 238 | Modal y lógica mezclados |

### 5.2 Lógica Copiada/Pegada

**Ejemplo 1: Fetch pattern**
```typescript
// Se repite en ~20 lugares
const response = await fetch(
  import.meta.env.VITE_API_URL + "/endpoint",
  { credentials: "include", ... }
);
const json = await response.json();
if (!response.ok || isApiError(json)) {
  throw new Error(getErrorMessage(json));
}
```

**Solución:** Crear un `apiClient`:
```typescript
// utils/api-client.ts
export async function apiClient<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(import.meta.env.VITE_API_URL + path, {
    credentials: "include",
    ...options,
  });
  const json = await response.json();
  if (!response.ok || isApiError(json)) throw new Error(getErrorMessage(json));
  return json as T;
}
```

**Ejemplo 2: Auth check en handlers**
```typescript
// Se repite en CADA endpoint
const auth = await getAuth(request);
if (!auth.authenticated) return unauthorized();
```

**Solución:** Middleware o wrapper.

### 5.3 Nombres Confusos

| Actual | Problema | Sugerencia |
|--------|----------|------------|
| `to.ts` | No describe qué hace | `promise-helpers.ts` o `await-to.ts` |
| `queryProjectDetails` | Variable, no hook | `useProjectDetails` |
| `mutationAuthLogin` | Mezcla naming | `loginMutation` |
| `parsedLoginData` | Redundante | `credentials` o `loginPayload` |

### 5.4 Code Smells Detectados

1. **Switch implícito en roles:**
   ```typescript
   // roles.ts
   const isOwnerRole = safeRole === ProjectRole.OWNER;
   const isEditorRole = safeRole === ProjectRole.EDITOR;
   const canEditContent = isOwnerRole || isEditorRole;
   ```
   Esto funcionará, pero podría usar un mapa de permisos.

2. **Magic strings:**
   ```typescript
   role: "owner"  // En vez de ProjectRole.OWNER
   ```
   Inconsistente uso de constantes.

3. **Callbacks anidados:**
   ```typescript
   setEditingColor({
     colorName,
     colorIndex: index,
   })
   ```
   El estado de "editing" está separado del color, creando sincronización manual.

---

## 6) ERRORES POTENCIALES Y RIESGOS

### 6.1 Race Conditions

**Problema en `sign-in/route.ts`:**
```typescript
// Entre estas líneas puede haber race condition
let savedEasySignIn = await prisma.easySignIn.findUnique({...});
if (!savedEasySignIn) {
  await prisma.easySignIn.create({...});  // Puede fallar si otro request ganó
}
```

**Solución:** Usar transacción o `upsert`.

### 6.2 Usos Peligrosos de `any`

```typescript
// server/router.ts
export function matchRoute(routes: any[], pathname: string)  // ❌

// withCookiesResponse.ts
export function withCookieResponse(body: any, init: ResponseInit = {})  // ❌

// server.ts
headers: req.headers as any  // ❌
```

**Impacto:** Pérdida de type safety, posibles runtime errors.

### 6.3 Validaciones Ausentes

| Endpoint | Falta |
|----------|-------|
| `POST /auth/sign-in` | Rate limiting |
| `PUT /projects/themes/edit` | Límite de tamaño de JSON |
| `POST /user/avatar` | Validación de tipo de archivo |
| Todos | Validación de Content-Type |

### 6.4 Confianza Excesiva en Cliente

```typescript
// El cliente envía email sin re-validar en algunos flujos
navigate(`/auth/new/confirm?email=${encodeURIComponent(data.email)}`);
```

El email viene del formulario y se usa directamente.

### 6.5 Manejo Pobre de Errores

```typescript
// server.ts - catch genérico
try {
  response = await handler(request, { params: route.params });
} catch (error) {
  console.error(`[request] Handler error:`, error);  // Loggea todo
  res.writeHead(500);
  return res.end(JSON.stringify({ error: "Internal Server Error" }));
}
```

**Problemas:**
- No distingue tipos de error (validation vs system vs business).
- Loggea errores completos que pueden contener datos sensibles.
- No hay sistema de error reporting (Sentry, etc.).

### 6.6 Seguridad - Resumen de Riesgos

| Riesgo | Severidad | Mitigación Sugerida |
|--------|-----------|---------------------|
| Brute force en login | 🔴 Alta | Rate limiting con sliding window |
| SQL injection | 🟢 Baja | Prisma parameteriza queries |
| XSS | 🟢 Baja | React escapa por defecto, cookies HttpOnly |
| CSRF | 🟡 Media | SameSite=Lax ayuda, pero podría agregarse token |
| Info disclosure en errores | 🟡 Media | Sanitizar mensajes de error |
| Datos sensibles en logs | 🟡 Media | Filtrar passwords/tokens en logs |

---

## 7) DX (DEVELOPER EXPERIENCE)

### 7.1 Facilidad de Setup

**✅ Lo bueno:**
- Documentación clara en `docs/` (environment, development, deployment).
- Scripts bien organizados en `package.json` raíz.
- Turborepo configura dependencias automáticamente.

**⚠️ Lo mejorable:**
- Requiere **Node 24** (muy nuevo, puede dar problemas).
- Necesita PostgreSQL + MinIO externos (no hay docker-compose para dev).
- Certificados TLS manuales para desarrollo.

### 7.2 Scripts Disponibles

```json
// Root
"dev": "turbo run dev",
"build": "turbo run build",
"dev:client": "turbo run dev --filter=@mantine-studio/client",
"dev:server": "turbo run dev --filter=@mantine-studio/server",

// Server
"generate": "prisma generate",
"migrate": "prisma migrate dev",
"seed": "tsx prisma/seed.ts"
```

### 7.3 TypeScript Config

```jsonc
// tsconfig.json raíz
{
  "strict": true,
  // "noUncheckedIndexedAccess": true,  // Comentado (hay muchos errores)
  "noImplicitOverride": true,
  "noFallthroughCasesInSwitch": true,
}
```

**⚠️ Nota:** `noUncheckedIndexedAccess` está deshabilitado, lo que reduce type safety.

### 7.4 Linting/Formateo

- **ESLint 9** configurado con `@eslint/js`, `typescript-eslint`, `react-hooks`, `react-refresh`.
- **Prettier** está en devDependencies del server pero no hay config compartida.
- No hay **pre-commit hooks** (Husky + lint-staged).

### 7.5 Mejoras Sugeridas para DX

1. **Agregar `docker-compose.yml` para desarrollo:**
   ```yaml
   services:
     postgres:
       image: postgres:16
     minio:
       image: minio/minio
     mailhog:
       image: mailhog/mailhog
   ```

2. **Agregar script de setup:**
   ```json
   "setup": "npm install && npm run --workspace=server generate && npm run --workspace=server migrate"
   ```

3. **Pre-commit hooks:**
   ```json
   "prepare": "husky install"
   ```

4. **Type-check script:**
   ```json
   "typecheck": "turbo run typecheck"
   ```

---

## 8) LISTA DE "QUICK WINS"

Cambios de bajo esfuerzo con alto impacto:

### Prioridad Alta (hacer primero)

1. **Crear `apiClient` centralizado**
   - Archivo: `apps/client/src/features/utils/api-client.ts`
   - Impacto: Elimina ~20 duplicaciones de fetch
   - Esfuerzo: 30 min

2. **Agregar rate limiting básico a login**
   - Archivo: `apps/server/lib/rate-limit.ts` + uso en `sign-in/route.ts`
   - Impacto: Seguridad crítica
   - Esfuerzo: 1 hora

3. **Tipar el router correctamente**
   - Archivo: `apps/server/server/router.ts`
   - Cambio: `routes: any[]` → interface tipada
   - Esfuerzo: 30 min

4. **Extraer constantes de duración a shared**
   - Archivo: `packages/shared/src/constants/durations.ts`
   - Contenido: `SESSION_DURATION = 7 * 24 * 60 * 60 * 1000`
   - Esfuerzo: 15 min

### Prioridad Media

5. **Mover `formatRelativeDate` a shared**
   - De: `ListProjects.tsx`
   - A: `packages/shared/src/utils/date.ts`
   - Esfuerzo: 15 min

6. **Usar enum de Prisma para roles**
   ```prisma
   enum ProjectRole {
     OWNER
     EDITOR
     VIEWER
   }
   ```
   - Esfuerzo: 30 min + migración

7. **Agregar `withAuth` wrapper para handlers**
   ```typescript
   export const withAuth = (handler: AuthedHandler) => async (req: Request) => {
     const auth = await getAuth(req);
     if (!auth.authenticated) return unauthorized();
     return handler(req, auth);
   };
   ```
   - Esfuerzo: 1 hora

8. **Dividir `examples-list.tsx`**
   - Crear un archivo por categoría de componente
   - Esfuerzo: 1 hora

### Prioridad Baja (nice to have)

9. **Renombrar `to.ts` → `promise-helpers.ts`**
10. **Agregar debounce a updates de tema**
11. **Crear docker-compose.yml para desarrollo**
12. **Agregar pre-commit hooks con Husky**

---

## 9) ROADMAP TÉCNICO A MEDIANO PLAZO

### PASO 1: SEGURIDAD Y BUGS CRÍTICOS (1-2 semanas)

**Objetivo:** Eliminar vulnerabilidades y errores que podrían causar problemas en producción.

| Acción | Impacto |
|--------|---------|
| Implementar rate limiting en auth endpoints | Previene brute force |
| Agregar validación de Content-Type en requests | Previene ataques de parsing |
| Sanitizar logs (no loggear passwords/tokens) | Seguridad operacional |
| Arreglar race condition en easy sign-in | Evita errores en concurrencia |
| Agregar transacciones en operaciones críticas | Consistencia de datos |

### PASO 2: ORDEN Y ORGANIZACIÓN (2-3 semanas)

**Objetivo:** Reducir deuda técnica y mejorar mantenibilidad.

| Acción | Impacto |
|--------|---------|
| Crear `apiClient` centralizado | Elimina duplicación, facilita cambios |
| Crear wrapper `withAuth` para handlers | Código más limpio |
| Dividir God Components (ThemeEditorSidebar, etc.) | Mejor testabilidad |
| Tipar correctamente `router.ts` | Type safety |
| Estandarizar nombres de hooks/queries | Consistencia |

### PASO 3: CONSOLIDAR SHARED (1-2 semanas)

**Objetivo:** Tener una fuente de verdad clara para tipos y validaciones.

| Acción | Impacto |
|--------|---------|
| Mover constantes a shared | Evita magic numbers |
| Unificar tipos (usar `z.infer` consistentemente) | Menos duplicación |
| Agregar helpers de fecha/formato a shared | Reutilización |
| Crear barrel exports más claros | Mejor DX de imports |

### PASO 4: PERFORMANCE Y UX (2-3 semanas)

**Objetivo:** Mejorar experiencia de usuario y tiempos de respuesta.

| Acción | Impacto |
|--------|---------|
| Agregar debounce en editor de temas | Menos requests, mejor UX |
| Implementar optimistic updates | UI más responsiva |
| Agregar caching en queries estáticas | Menos carga en servidor |
| Lazy loading de rutas | Bundle más pequeño |
| Skeleton states consistentes | Mejor percepción de velocidad |

### PASO 5: PREPARACIÓN PARA FEATURES GRANDES (3-4 semanas)

**Objetivo:** Sentar bases para el Page Builder y features avanzados.

| Acción | Impacto |
|--------|---------|
| Definir DSL para componentes de página | Base para Page Builder |
| Crear sistema de plugins/extensiones | Arquitectura escalable |
| Implementar versioning de temas | Undo/redo, historial |
| Agregar colaboración en tiempo real (opcional) | Feature killer |
| Documentar API interna | Onboarding de devs |

---

## 10) ARCHIVOS CLAVE PARA REFERENCIA

### Backend

| Archivo | Descripción |
|---------|-------------|
| `apps/server/server.ts` | Entry point, configuración HTTP/HTTPS |
| `apps/server/server/router.ts` | Router file-based |
| `apps/server/lib/auth.ts` | Sistema de autenticación |
| `apps/server/lib/response.ts` | Helpers de respuesta |
| `apps/server/lib/validation.ts` | Validación con Zod |
| `apps/server/lib/cookieConfig.ts` | Configuración de cookies |
| `apps/server/prisma/schema.prisma` | Modelos de datos |
| `apps/server/api/auth/sign-in/route.ts` | Ejemplo de endpoint |

### Frontend

| Archivo | Descripción |
|---------|-------------|
| `apps/client/src/main.tsx` | Entry point |
| `apps/client/src/app.tsx` | Configuración de providers |
| `apps/client/src/features/routes/routes.tsx` | Definición de rutas |
| `apps/client/src/features/mantine/provider.tsx` | MantineProvider dinámico |
| `apps/client/src/features/query/client.ts` | QueryClient |
| `apps/client/src/features/editor/theme/ThemeEditorSidebar.tsx` | Editor principal |
| `apps/client/src/features/projects/queryProjectDetails.ts` | Ejemplo de query |

### Shared

| Archivo | Descripción |
|---------|-------------|
| `packages/shared/src/index.ts` | Barrel export |
| `packages/shared/src/schemas/auth.ts` | Schemas de auth |
| `packages/shared/src/schemas/mantine-theme.ts` | Schema del tema |
| `packages/shared/src/roles.ts` | Sistema de permisos |
| `packages/shared/src/types/api.ts` | Tipos de API |

### Configuración

| Archivo | Descripción |
|---------|-------------|
| `package.json` | Workspaces y scripts raíz |
| `turbo.json` | Configuración de Turborepo |
| `tsconfig.json` | TypeScript raíz |
| `apps/client/vite.config.ts` | Config de Vite |
| `docs/environment.md` | Variables de entorno |
| `docs/development.md` | Guía de desarrollo |

---

## CONCLUSIÓN

**Mantine Studio es un proyecto bien estructurado** con buenas decisiones arquitectónicas (monorepo, shared types, Prisma, TanStack Query). Sin embargo, tiene áreas claras de mejora:

**Lo que está bien:**
- Arquitectura de monorepo limpia.
- Uso de Zod para validación compartida.
- Sistema de roles flexible.
- Código en general legible.

**Lo que necesita atención urgente:**
- Seguridad (rate limiting, sanitización de logs).
- Reducir duplicación de código.
- Dividir componentes grandes.

**Lo que haría primero como Tech Lead:**
1. Implementar rate limiting (hoy).
2. Crear `apiClient` centralizado (esta semana).
3. Dividir `ThemeEditorSidebar.tsx` (próxima semana).
4. Definir el contrato de la API claramente con OpenAPI (próximo sprint).

Con estas mejoras, el proyecto estará listo para escalar tanto en features como en equipo de desarrollo.

---

*Auditoría generada el 1 de diciembre de 2025*
