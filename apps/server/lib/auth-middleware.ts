/**
 * Auth Middleware Helpers
 * 
 * Provides wrapper functions to reduce boilerplate in route handlers
 * that require authentication.
 */

import { getAuth, type AuthResult } from "./auth";
import { unauthorized, forbidden } from "./response";
import { getUserProjectRole, hasProjectRole, isProjectOwner, canEditProject } from "./auth";
import { ProjectRole } from "@shared/roles";

/**
 * Authenticated request context
 */
export interface AuthContext {
  userId: string;
  sessionToken: string;
}

/**
 * Handler context passed to authenticated handlers
 */
export interface AuthHandlerContext {
  request: Request;
  auth: AuthContext;
  params?: Record<string, string> | undefined;
}

/**
 * Handler function that requires authentication
 */
export type AuthenticatedHandler = (
  ctx: AuthHandlerContext
) => Response | Promise<Response>;

/**
 * Wrap a handler to require authentication
 * 
 * @example
 * export const GET = withAuth(async ({ request, auth }) => {
 *   const userId = auth.userId;
 *   // ... handler logic
 *   return success({ data });
 * });
 */
export function withAuth(handler: AuthenticatedHandler) {
  return async (
    request: Request,
    context?: { params?: Record<string, string> }
  ): Promise<Response> => {
    const auth = await getAuth(request);

    if (!auth.authenticated) {
      return unauthorized();
    }

    return handler({
      request,
      auth: { userId: auth.userId, sessionToken: auth.sessionToken },
      params: context?.params,
    });
  };
}

/**
 * Project auth context with role information
 */
export interface ProjectAuthContext extends AuthContext {
  projectId: string;
  role: string;
}

/**
 * Handler context for project-authenticated handlers
 */
export interface ProjectHandlerContext {
  request: Request;
  auth: AuthContext;
  projectId: string;
  role: string;
  params?: Record<string, string> | undefined;
}

/**
 * Handler function that requires project membership
 */
export type ProjectMemberHandler = (
  ctx: ProjectHandlerContext
) => Response | Promise<Response>;

/**
 * Options for project auth wrapper
 */
export interface ProjectAuthOptions {
  /** Minimum role required (default: any member) */
  requiredRole?: ProjectRole;
  /** Where to get projectId from ('body' | 'query' | 'params') */
  projectIdSource?: "body" | "query" | "params";
  /** Field name for projectId (default: 'projectId') */
  projectIdField?: string;
}

/**
 * Wrap a handler to require project membership with optional role check
 * 
 * @example
 * // Any member can access
 * export const GET = withProjectAuth(async ({ request, auth, projectId }) => {
 *   return success({ projectId });
 * });
 * 
 * @example
 * // Only owners can access
 * export const DELETE = withProjectOwner(
 *   async ({ projectId }) => {
 *     await deleteProject(projectId);
 *     return noContent();
 *   },
 *   { projectIdSource: "body" }
 * );
 */
export function withProjectAuth(
  handler: ProjectMemberHandler,
  options: ProjectAuthOptions = {}
) {
  const {
    requiredRole,
    projectIdSource = "query",
    projectIdField = "projectId",
  } = options;

  return async (
    request: Request,
    context?: { params?: Record<string, string> }
  ): Promise<Response> => {
    // First check authentication
    const auth = await getAuth(request);
    if (!auth.authenticated) {
      return unauthorized();
    }

    // Extract projectId based on source
    let projectId: string | null = null;

    if (projectIdSource === "params" && context?.params) {
      projectId = context.params[projectIdField] ?? null;
    } else if (projectIdSource === "query") {
      const url = new URL(request.url);
      projectId = url.searchParams.get(projectIdField);
    } else if (projectIdSource === "body") {
      // Clone request to read body without consuming it
      const clonedRequest = request.clone();
      try {
        const body = await clonedRequest.json() as Record<string, unknown>;
        const value = body[projectIdField];
        projectId = typeof value === "string" ? value : null;
      } catch {
        projectId = null;
      }
    }

    if (!projectId) {
      return unauthorized("Project ID is required");
    }

    // Check project membership and role
    const role = await getUserProjectRole(auth.userId, projectId);
    if (!role) {
      return forbidden("Not a member of this project");
    }

    // Check required role if specified
    if (requiredRole) {
      const hasRole = await hasProjectRole(auth.userId, projectId, requiredRole);
      if (!hasRole) {
        return forbidden(`Requires ${requiredRole} role`);
      }
    }

    return handler({
      request,
      auth: { userId: auth.userId, sessionToken: auth.sessionToken },
      projectId,
      role,
      params: context?.params,
    });
  };
}

/**
 * Wrap a handler to require project owner role
 * 
 * Shorthand for withProjectAuth(handler, { requiredRole: ProjectRole.OWNER })
 */
export function withProjectOwner(
  handler: ProjectMemberHandler,
  options: Omit<ProjectAuthOptions, "requiredRole"> = {}
) {
  return withProjectAuth(handler, { ...options, requiredRole: ProjectRole.OWNER });
}

/**
 * Wrap a handler to require at least editor role
 * 
 * Shorthand for withProjectAuth(handler, { requiredRole: ProjectRole.EDITOR })
 */
export function withProjectEditor(
  handler: ProjectMemberHandler,
  options: Omit<ProjectAuthOptions, "requiredRole"> = {}
) {
  return withProjectAuth(handler, { ...options, requiredRole: ProjectRole.EDITOR });
}
