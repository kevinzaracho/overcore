import { COOKIE_NAMES } from "./cookieConfig";
import { parseCookies } from "./parseCookies";
import prisma from "./prisma";
import { ProjectRole, hasMinimumRole } from "@shared/roles";
import {
  getCachedSession,
  cacheSession,
  invalidateSession,
  isUserCached,
  cacheUserExists,
} from "./sessionCache.ts";
import { redis, isRedisAvailable, REDIS_KEYS } from "./redis.ts";
import { logger } from "./logger.ts";

export type AuthResult =
  | { authenticated: true; userId: string; sessionToken: string }
  | { authenticated: false; userId: null; sessionToken: null };

/**
 * Get authenticated user ID from request
 *
 * Uses Redis cache-aside pattern:
 * 1. Check Redis for cached session → if hit, skip PostgreSQL
 * 2. If Redis miss, query PostgreSQL and populate Redis cache
 * 3. If Redis is down, falls back to PostgreSQL-only (transparent)
 */
export async function getAuth(request: Request): Promise<AuthResult> {
  const cookies = parseCookies(request);
  const session = cookies.get(COOKIE_NAMES.session);

  if (!session) {
    return { authenticated: false, userId: null, sessionToken: null };
  }

  const token = session.value;

  // ── 1. Try Redis cache first ──────────────────────────────────
  const cached = await getCachedSession(token);

  if (cached) {
    // Session found in Redis — still verify user exists (also cached)
    const userKnown = await isUserCached(cached.userId);

    if (userKnown) {
      // Full cache hit — zero PostgreSQL queries
      return { authenticated: true, userId: cached.userId, sessionToken: token };
    }

    // User not in cache — verify in PostgreSQL and cache result
    const user = await prisma.user.findUnique({
      where: { id: cached.userId },
      select: { id: true },
    });

    if (!user) {
      // User was deleted — clean up
      await invalidateSession(token, cached.userId);
      await prisma.session.delete({ where: { token } }).catch(() => {});
      return { authenticated: false, userId: null, sessionToken: null };
    }

    // Cache user existence for next time
    await cacheUserExists(user.id);
    return { authenticated: true, userId: cached.userId, sessionToken: token };
  }

  // ── 2. Redis miss — fallback to PostgreSQL ────────────────────
  const dbSession = await prisma.session.findUnique({
    where: { token },
    select: { userId: true, expiresAt: true },
  });

  if (!dbSession) {
    return { authenticated: false, userId: null, sessionToken: null };
  }

  if (dbSession.expiresAt < new Date()) {
    // Clean up expired session
    await prisma.session.delete({ where: { token } }).catch(() => {});
    await invalidateSession(token, dbSession.userId);
    return { authenticated: false, userId: null, sessionToken: null };
  }

  // Verify user exists and is not soft-deleted
  const user = await prisma.user.findUnique({
    where: { id: dbSession.userId },
    select: { id: true },
  });

  if (!user) {
    // Clean up session for non-existent/deleted user
    await prisma.session.delete({ where: { token } }).catch(() => {});
    await invalidateSession(token, dbSession.userId);
    return { authenticated: false, userId: null, sessionToken: null };
  }

  // ── 3. Populate Redis cache for next request ──────────────────
  await cacheSession(token, dbSession.userId, dbSession.expiresAt);
  await cacheUserExists(dbSession.userId);

  return { authenticated: true, userId: dbSession.userId, sessionToken: token };
}

/**
 * Get user's role in a project
 *
 * Uses Redis cache-aside pattern:
 * 1. Check Redis for cached role → if hit, skip PostgreSQL
 * 2. If miss, query PostgreSQL and populate Redis (TTL 15min)
 * 3. If Redis down, falls back to PostgreSQL-only
 */
const PROJECT_ROLE_TTL = 900; // 15 minutes

export async function getUserProjectRole(
  userId: string,
  projectId: string
): Promise<string | null> {
  // ── 1. Try Redis cache ───────────────────────────────────────
  if (isRedisAvailable()) {
    try {
      const cached = await redis.get(REDIS_KEYS.projectRole(userId, projectId));
      if (cached !== null) {
        // "none" means we already checked and user is NOT a member
        return cached === "none" ? null : cached;
      }
    } catch (err) {
      logger.error("[auth] Error reading project role cache:", err);
    }
  }

  // ── 2. Redis miss — query PostgreSQL ─────────────────────────
  const membership = await prisma.projectUserMember.findFirst({
    where: { userId, projectId },
    select: { role: true },
  });

  const role = membership?.role ?? null;

  // ── 3. Populate Redis cache ──────────────────────────────────
  if (isRedisAvailable()) {
    try {
      await redis.set(
        REDIS_KEYS.projectRole(userId, projectId),
        role ?? "none",
        "EX",
        PROJECT_ROLE_TTL
      );
    } catch (err) {
      logger.error("[auth] Error caching project role:", err);
    }
  }

  return role;
}

/**
 * Cache a known project role in Redis (e.g. after creating a project)
 */
export async function cacheProjectRole(
  userId: string,
  projectId: string,
  role: string
): Promise<void> {
  if (!isRedisAvailable()) return;
  try {
    await redis.set(
      REDIS_KEYS.projectRole(userId, projectId),
      role,
      "EX",
      PROJECT_ROLE_TTL
    );
  } catch (err) {
    logger.error("[auth] Error caching project role:", err);
  }
}

/**
 * Invalidate cached project role (e.g. on project delete, role change)
 */
export async function invalidateProjectRole(
  userId: string,
  projectId: string
): Promise<void> {
  if (!isRedisAvailable()) return;
  try {
    await redis.del(REDIS_KEYS.projectRole(userId, projectId));
  } catch (err) {
    logger.error("[auth] Error invalidating project role cache:", err);
  }
}

/**
 * Check if user is a member of a project
 */
export async function isMemberOfProject(userId: string, projectId: string): Promise<boolean> {
  const role = await getUserProjectRole(userId, projectId);
  return role !== null;
}

/**
 * Check if user has at least the required role in a project
 */
export async function hasProjectRole(
  userId: string,
  projectId: string,
  requiredRole: ProjectRole
): Promise<boolean> {
  const role = await getUserProjectRole(userId, projectId);
  if (!role) return false;
  return hasMinimumRole(role, requiredRole);
}

/**
 * Check if user is owner of a project
 */
export async function isProjectOwner(userId: string, projectId: string): Promise<boolean> {
  return hasProjectRole(userId, projectId, ProjectRole.OWNER);
}

/**
 * Check if user can edit a project (owner or editor)
 */
export async function canEditProject(userId: string, projectId: string): Promise<boolean> {
  return hasProjectRole(userId, projectId, ProjectRole.EDITOR);
}
