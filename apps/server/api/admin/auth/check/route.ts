import { getAdminAuth } from "@/lib/admin-auth";
import { success, unauthorized } from "@/lib/response";

/**
 * GET /api/admin/auth/check
 *
 * Validate admin session. Returns 200 if authenticated, 401 if not.
 */
export async function GET(request: Request) {
  const auth = await getAdminAuth(request);

  if (!auth.authenticated) {
    return unauthorized();
  }

  return success({ authenticated: true });
}
