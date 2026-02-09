import { redis, isRedisAvailable, REDIS_KEYS } from "./redis.ts";
import { logger } from "./logger.ts";

/**
 * Session Cache — Redis layer for session validation
 *
 * Pattern: Cache-Aside (Lazy Loading)
 * - On read: check Redis first → if miss, read from PostgreSQL and populate Redis
 * - On write (create): write to PostgreSQL AND Redis
 * - On delete (logout/revoke): delete from PostgreSQL AND Redis
 *
 * If Redis is down, all operations gracefully fallback to PostgreSQL-only.
 * Sessions always remain the source of truth in PostgreSQL.
 */

interface CachedSession {
  userId: string;
  expiresAt: number; // Unix timestamp in ms
}

/**
 * Cache a session in Redis.
 * Called after creating a session in PostgreSQL.
 *
 * @param token - Session token (UUID)
 * @param userId - User ID
 * @param expiresAt - Session expiration date
 */
export async function cacheSession(
  token: string,
  userId: string,
  expiresAt: Date
): Promise<void> {
  if (!isRedisAvailable()) return;

  try {
    const ttlSeconds = Math.max(1, Math.floor((expiresAt.getTime() - Date.now()) / 1000));
    const data: CachedSession = { userId, expiresAt: expiresAt.getTime() };

    await redis.set(
      REDIS_KEYS.session(token),
      JSON.stringify(data),
      "EX",
      ttlSeconds
    );

    // Track session in user's session set (for bulk invalidation)
    await redis.sadd(REDIS_KEYS.userSessions(userId), token);
  } catch (err) {
    logger.error("[sessionCache] Error caching session:", err);
    // Non-fatal — PostgreSQL is the source of truth
  }
}

/**
 * Get a cached session from Redis.
 * Returns null if not in cache (caller should fallback to PostgreSQL).
 */
export async function getCachedSession(
  token: string
): Promise<CachedSession | null> {
  if (!isRedisAvailable()) return null;

  try {
    const raw = await redis.get(REDIS_KEYS.session(token));
    if (!raw) return null;

    const data = JSON.parse(raw) as CachedSession;

    // Double-check expiration (Redis TTL should handle this, but be safe)
    if (data.expiresAt <= Date.now()) {
      // Expired — clean up and return null
      await invalidateSession(token, data.userId);
      return null;
    }

    return data;
  } catch (err) {
    logger.error("[sessionCache] Error reading cached session:", err);
    return null; // Fallback to PostgreSQL
  }
}

/**
 * Remove a session from Redis cache.
 * Called on logout, session revoke, or when a session is found expired.
 */
export async function invalidateSession(
  token: string,
  userId?: string
): Promise<void> {
  if (!isRedisAvailable()) return;

  try {
    await redis.del(REDIS_KEYS.session(token));

    if (userId) {
      await redis.srem(REDIS_KEYS.userSessions(userId), token);
    }
  } catch (err) {
    logger.error("[sessionCache] Error invalidating session:", err);
  }
}

/**
 * Invalidate ALL sessions for a user.
 * Called on: delete account, change password (revoke others).
 */
export async function invalidateAllUserSessions(userId: string): Promise<void> {
  if (!isRedisAvailable()) return;

  try {
    // Get all session tokens for this user
    const tokens = await redis.smembers(REDIS_KEYS.userSessions(userId));

    if (tokens.length > 0) {
      // Delete all session keys + the set itself in a pipeline
      const pipeline = redis.pipeline();
      for (const token of tokens) {
        pipeline.del(REDIS_KEYS.session(token));
      }
      pipeline.del(REDIS_KEYS.userSessions(userId));
      await pipeline.exec();
    }
  } catch (err) {
    logger.error("[sessionCache] Error invalidating all user sessions:", err);
  }
}

/**
 * Invalidate all sessions for a user EXCEPT the current one.
 * Called on: change password with revokeOtherSessions=true.
 */
export async function invalidateOtherUserSessions(
  userId: string,
  keepToken: string
): Promise<void> {
  if (!isRedisAvailable()) return;

  try {
    const tokens = await redis.smembers(REDIS_KEYS.userSessions(userId));
    const toDelete = tokens.filter((t) => t !== keepToken);

    if (toDelete.length > 0) {
      const pipeline = redis.pipeline();
      for (const token of toDelete) {
        pipeline.del(REDIS_KEYS.session(token));
        pipeline.srem(REDIS_KEYS.userSessions(userId), token);
      }
      await pipeline.exec();
    }
  } catch (err) {
    logger.error("[sessionCache] Error invalidating other sessions:", err);
  }
}

/**
 * Cache that a user exists (lightweight, just a flag).
 * Avoids the second DB query in getAuth() on every request.
 * TTL: 5 minutes — short enough that deleted users get caught quickly.
 */
export async function cacheUserExists(userId: string): Promise<void> {
  if (!isRedisAvailable()) return;

  try {
    await redis.set(REDIS_KEYS.userExists(userId), "1", "EX", 300); // 5 min
  } catch {
    // Non-fatal
  }
}

/**
 * Check if a user is known to exist (from cache).
 * Returns null if unknown (caller should query PostgreSQL).
 */
export async function isUserCached(userId: string): Promise<boolean | null> {
  if (!isRedisAvailable()) return null;

  try {
    const result = await redis.get(REDIS_KEYS.userExists(userId));
    return result === "1" ? true : null; // null = unknown, true = exists
  } catch {
    return null;
  }
}

/**
 * Invalidate user existence cache.
 * Called when a user is soft-deleted.
 */
export async function invalidateUserCache(userId: string): Promise<void> {
  if (!isRedisAvailable()) return;

  try {
    await redis.del(REDIS_KEYS.userExists(userId));
  } catch {
    // Non-fatal
  }
}
