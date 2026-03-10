/**
 * Admin Auth — Session management for admin users
 *
 * Completely separate from the regular user auth system.
 * Uses AdminUser/AdminSession models and a dedicated cookie.
 */

import { ADMIN_COOKIE_NAMES } from "./cookieConfig";
import { parseCookies } from "./parseCookies";
import prisma from "./prisma";
import { redis, isRedisAvailable, REDIS_KEYS } from "./redis.ts";
import { logger } from "./logger.ts";

export type AdminAuthResult =
  | { authenticated: true; adminUserId: string; sessionToken: string }
  | { authenticated: false; adminUserId: null; sessionToken: null };

const ADMIN_SESSION_CACHE_PREFIX = "admin_session";

/**
 * Get authenticated admin user from request
 *
 * Uses Redis cache-aside pattern (same as user auth):
 * 1. Check Redis for cached admin session
 * 2. If miss, query PostgreSQL and populate Redis
 * 3. If Redis down, falls back to PostgreSQL-only
 */
export async function getAdminAuth(request: Request): Promise<AdminAuthResult> {
  const cookies = parseCookies(request);
  const sessionCookie = cookies.get(ADMIN_COOKIE_NAMES.adminSession);

  if (!sessionCookie) {
    return { authenticated: false, adminUserId: null, sessionToken: null };
  }

  const token = sessionCookie.value;

  // 1. Try Redis cache
  if (isRedisAvailable()) {
    try {
      const cached = await redis.get(`${ADMIN_SESSION_CACHE_PREFIX}:${token}`);
      if (cached) {
        const data = JSON.parse(cached) as { adminUserId: string; expiresAt: number };
        if (data.expiresAt > Date.now()) {
          return { authenticated: true, adminUserId: data.adminUserId, sessionToken: token };
        }
        // Expired in cache — clean up
        await redis.del(`${ADMIN_SESSION_CACHE_PREFIX}:${token}`);
      }
    } catch (err) {
      logger.error("[admin-auth] Redis cache read error:", err);
    }
  }

  // 2. Fallback to PostgreSQL
  const dbSession = await prisma.adminSession.findUnique({
    where: { token },
    select: { adminUserId: true, expiresAt: true },
  });

  if (!dbSession) {
    return { authenticated: false, adminUserId: null, sessionToken: null };
  }

  if (dbSession.expiresAt < new Date()) {
    await prisma.adminSession.delete({ where: { token } }).catch(() => {});
    return { authenticated: false, adminUserId: null, sessionToken: null };
  }

  // Verify admin exists
  const admin = await prisma.adminUser.findUnique({
    where: { id: dbSession.adminUserId },
    select: { id: true },
  });

  if (!admin) {
    await prisma.adminSession.delete({ where: { token } }).catch(() => {});
    return { authenticated: false, adminUserId: null, sessionToken: null };
  }

  // 3. Populate Redis
  if (isRedisAvailable()) {
    try {
      const ttl = Math.max(1, Math.floor((dbSession.expiresAt.getTime() - Date.now()) / 1000));
      await redis.set(
        `${ADMIN_SESSION_CACHE_PREFIX}:${token}`,
        JSON.stringify({ adminUserId: dbSession.adminUserId, expiresAt: dbSession.expiresAt.getTime() }),
        "EX",
        ttl
      );
    } catch (err) {
      logger.error("[admin-auth] Redis cache write error:", err);
    }
  }

  return { authenticated: true, adminUserId: dbSession.adminUserId, sessionToken: token };
}

/**
 * Cache an admin session in Redis after creation
 */
export async function cacheAdminSession(
  token: string,
  adminUserId: string,
  expiresAt: Date
): Promise<void> {
  if (!isRedisAvailable()) return;

  try {
    const ttl = Math.max(1, Math.floor((expiresAt.getTime() - Date.now()) / 1000));
    await redis.set(
      `${ADMIN_SESSION_CACHE_PREFIX}:${token}`,
      JSON.stringify({ adminUserId, expiresAt: expiresAt.getTime() }),
      "EX",
      ttl
    );
  } catch (err) {
    logger.error("[admin-auth] Error caching admin session:", err);
  }
}

/**
 * Invalidate an admin session from Redis
 */
export async function invalidateAdminSession(token: string): Promise<void> {
  if (!isRedisAvailable()) return;

  try {
    await redis.del(`${ADMIN_SESSION_CACHE_PREFIX}:${token}`);
  } catch (err) {
    logger.error("[admin-auth] Error invalidating admin session:", err);
  }
}
