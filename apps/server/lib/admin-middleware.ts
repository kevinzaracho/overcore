/**
 * Admin Auth Middleware
 *
 * Wrapper function to protect admin-only routes.
 * Uses getAdminAuth() to validate the admin_session cookie.
 */

import { getAdminAuth } from "./admin-auth";
import { unauthorized } from "./response";

/**
 * Authenticated admin request context
 */
export interface AdminAuthContext {
  adminUserId: string;
  sessionToken: string;
}

/**
 * Handler context passed to authenticated admin handlers
 */
export interface AdminHandlerContext {
  request: Request;
  auth: AdminAuthContext;
  params?: Record<string, string> | undefined;
}

/**
 * Handler function that requires admin authentication
 */
export type AdminAuthenticatedHandler = (
  ctx: AdminHandlerContext
) => Response | Promise<Response>;

/**
 * Wrap a handler to require admin authentication
 *
 * @example
 * export const GET = withAdminAuth(async ({ request, auth }) => {
 *   const adminId = auth.adminUserId;
 *   return success({ data });
 * });
 */
export function withAdminAuth(handler: AdminAuthenticatedHandler) {
  return async (
    request: Request,
    context?: { params?: Record<string, string> }
  ): Promise<Response> => {
    const auth = await getAdminAuth(request);

    if (!auth.authenticated) {
      return unauthorized();
    }

    return handler({
      request,
      auth: { adminUserId: auth.adminUserId, sessionToken: auth.sessionToken },
      params: context?.params,
    });
  };
}
