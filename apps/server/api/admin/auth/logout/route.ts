import { logger } from "@/lib/logger";
import { buildAdminSessionRemoval } from "@/lib/cookieConfig";
import { getAdminAuth, invalidateAdminSession } from "@/lib/admin-auth";
import prisma from "@/lib/prisma";
import { to } from "@/lib/to";
import { withCookieResponse } from "@/lib/withCookiesResponse";

/**
 * POST /api/admin/auth/logout
 *
 * Destroy the admin session and clear the cookie.
 */
export async function POST(request: Request) {
  const auth = await getAdminAuth(request);

  if (auth.authenticated) {
    // Delete session from DB
    const [err] = await to(
      prisma.adminSession.delete({ where: { token: auth.sessionToken } })
    );

    if (err) {
      logger.error("[admin-logout] Error deleting session:", err);
    }

    // Invalidate from Redis
    await invalidateAdminSession(auth.sessionToken);
  }

  const response = withCookieResponse({ success: true });
  response.cookies.delete(buildAdminSessionRemoval());

  return response;
}
