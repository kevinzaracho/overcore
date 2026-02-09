import Redis from "ioredis";
import { logger } from "./logger.ts";

/**
 * Redis Client
 *
 * Used for:
 * - Session caching (avoids hitting PostgreSQL on every authenticated request)
 * - Rate limiting (persistent across restarts, works with multiple instances)
 * - Presigned URL caching (replaces the PresignedUrlCache PostgreSQL table)
 *
 * Redis is a complement to PostgreSQL, not a replacement.
 * Critical data (users, projects, pages) stays in PostgreSQL.
 * Redis handles ephemeral, high-frequency data with automatic TTL expiration.
 */

const REDIS_URL = process.env.REDIS_URL;

/** Whether Redis is available (allows graceful fallback to DB-only mode) */
let redisAvailable = false;

/**
 * Create Redis client instance.
 * If REDIS_URL is not set, creates a dummy client that will never connect.
 */
function createRedisClient(): Redis {
  if (!REDIS_URL) {
    logger.warn("[redis] REDIS_URL not set — running without Redis (DB-only mode)");
    // Return a client that won't connect; all operations will gracefully fail
    const dummy = new Redis({ lazyConnect: true, enableOfflineQueue: false });
    return dummy;
  }

  const client = new Redis(REDIS_URL, {
    maxRetriesPerRequest: 3,
    retryStrategy(times) {
      // Exponential backoff: 200ms, 400ms, 800ms, ... max 5s
      const delay = Math.min(times * 200, 5000);
      return delay;
    },
    reconnectOnError(err) {
      // Reconnect on READONLY errors (happens during Redis failover)
      return err.message.includes("READONLY");
    },
    lazyConnect: true,
    enableOfflineQueue: false,
  });

  client.on("connect", () => {
    redisAvailable = true;
    logger.info("[redis] Connected to server");
  });

  client.on("ready", () => {
    redisAvailable = true;
  });

  client.on("error", (err) => {
    redisAvailable = false;
    logger.error("[redis] Connection error:", err.message);
  });

  client.on("close", () => {
    redisAvailable = false;
  });

  return client;
}

/** Global Redis client instance */
export const redis = createRedisClient();

/** Check if Redis is currently available */
export function isRedisAvailable(): boolean {
  return redisAvailable && redis.status === "ready";
}

/**
 * Connect to Redis with retry logic.
 * Called during server bootstrap (similar to ensureMinioConnection).
 */
export async function ensureRedisConnection(): Promise<void> {
  if (!REDIS_URL) {
    logger.warn("[redis] Skipping connection — REDIS_URL not configured");
    return;
  }

  const MAX_RETRIES = 5;
  const RETRY_DELAY_MS = 2000;

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      if (attempt === 1) {
        logger.info("[redis] Connecting to server...");
      } else {
        logger.info(`[redis] Attempt ${attempt}/${MAX_RETRIES} to reach server...`);
      }

      await redis.connect();
      // Verify connection with a simple ping
      await redis.ping();

      logger.info("[redis] Connection established");
      redisAvailable = true;
      return;
    } catch (error) {
      const errMsg = error instanceof Error ? error.message : String(error);

      // If already connected (e.g. from a prior attempt), just verify
      if (errMsg.includes("already")) {
        try {
          await redis.ping();
          logger.info("[redis] Connection established (already connected)");
          redisAvailable = true;
          return;
        } catch {
          // Fall through to retry
        }
      }

      logger.error(`[redis] Attempt ${attempt} failed:`, errMsg);

      if (attempt === MAX_RETRIES) {
        logger.warn("[redis] Could not connect after multiple attempts — running in DB-only mode");
        redisAvailable = false;
        return; // Don't throw — Redis is optional, server can work without it
      }

      await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
    }
  }
}

/**
 * Graceful shutdown — close Redis connection
 */
export async function disconnectRedis(): Promise<void> {
  if (redis.status === "ready" || redis.status === "connecting") {
    await redis.quit();
    logger.info("[redis] Disconnected");
  }
}

// ─── Key Prefixes ─────────────────────────────────────────────
// Centralized key naming to avoid collisions

export const REDIS_KEYS = {
  /** Session cache: session:{token} → JSON { userId, expiresAt } */
  session: (token: string) => `session:${token}`,

  /** User existence cache: user:{userId} → "1" */
  userExists: (userId: string) => `user:${userId}`,

  /** Rate limit: rl:{prefix}:{key} → count */
  rateLimit: (prefix: string, key: string) => `rl:${prefix}:${key}`,

  /** Presigned URL cache: avatar:{filename} → JSON { url, expiresAt } */
  avatarUrl: (filename: string) => `avatar:${filename}`,

  /** User sessions set: usersessions:{userId} → Set of session tokens */
  userSessions: (userId: string) => `usersessions:${userId}`,

  /** Project membership role: projrole:{userId}:{projectId} → role string */
  projectRole: (userId: string, projectId: string) => `projrole:${userId}:${projectId}`,
} as const;
