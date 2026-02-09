/**
 * Rate Limiter - Redis-backed with in-memory fallback
 *
 * Protects endpoints from brute force attacks by limiting
 * requests per IP/key within a time window.
 *
 * When Redis is available:
 * - Uses atomic INCR + EXPIRE for accurate, persistent rate limiting
 * - Works across server restarts and multiple instances
 *
 * When Redis is unavailable:
 * - Falls back to in-memory Map (same behavior as before)
 */

import { redis, isRedisAvailable, REDIS_KEYS } from "./redis.ts";
import { logger } from "./logger.ts";

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

interface RateLimitConfig {
  /** Maximum number of requests allowed within the window */
  maxRequests: number;
  /** Time window in milliseconds */
  windowMs: number;
  /** Optional key prefix for namespacing */
  keyPrefix?: string;
}

interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: number;
  retryAfterMs: number;
}

// ─── In-memory fallback store ─────────────────────────────────
const memoryStore = new Map<string, RateLimitEntry>();

// Clean up expired entries every minute (fallback only)
setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of memoryStore.entries()) {
    if (now >= entry.resetAt) {
      memoryStore.delete(key);
    }
  }
}, 60_000);

/**
 * Check rate limit using Redis (primary) or in-memory (fallback)
 */
async function checkRedisRateLimit(
  key: string,
  config: RateLimitConfig
): Promise<RateLimitResult> {
  const prefix = config.keyPrefix ?? "default";
  const redisKey = REDIS_KEYS.rateLimit(prefix, key);
  const windowSeconds = Math.ceil(config.windowMs / 1000);

  try {
    // Atomic increment + set TTL if key is new
    const count = await redis.incr(redisKey);

    if (count === 1) {
      // First request in this window — set expiration
      await redis.expire(redisKey, windowSeconds);
    }

    // Get TTL to calculate resetAt
    const ttl = await redis.ttl(redisKey);
    const resetAt = Date.now() + (ttl > 0 ? ttl * 1000 : config.windowMs);

    if (count > config.maxRequests) {
      return {
        allowed: false,
        remaining: 0,
        resetAt,
        retryAfterMs: ttl > 0 ? ttl * 1000 : config.windowMs,
      };
    }

    return {
      allowed: true,
      remaining: config.maxRequests - count,
      resetAt,
      retryAfterMs: 0,
    };
  } catch (err) {
    logger.error("[rate-limit] Redis error, falling back to in-memory:", err);
    // Fall through to memory-based check
    return checkMemoryRateLimit(key, config);
  }
}

/**
 * In-memory rate limit check (fallback when Redis is unavailable)
 */
function checkMemoryRateLimit(
  key: string,
  config: RateLimitConfig
): RateLimitResult {
  const now = Date.now();
  const fullKey = config.keyPrefix ? `${config.keyPrefix}:${key}` : key;

  const entry = memoryStore.get(fullKey);

  if (!entry || now >= entry.resetAt) {
    const resetAt = now + config.windowMs;
    memoryStore.set(fullKey, { count: 1, resetAt });
    return {
      allowed: true,
      remaining: config.maxRequests - 1,
      resetAt,
      retryAfterMs: 0,
    };
  }

  if (entry.count >= config.maxRequests) {
    return {
      allowed: false,
      remaining: 0,
      resetAt: entry.resetAt,
      retryAfterMs: entry.resetAt - now,
    };
  }

  entry.count++;
  memoryStore.set(fullKey, entry);
  return {
    allowed: true,
    remaining: config.maxRequests - entry.count,
    resetAt: entry.resetAt,
    retryAfterMs: 0,
  };
}

// Check if running in development mode
const isDevelopment = process.env.NODE_ENV !== "production";

/**
 * Predefined rate limit configurations
 * More permissive in development, strict in production
 */
export const RATE_LIMITS = {
  /** Strict limit for auth endpoints */
  AUTH_STRICT: {
    maxRequests: isDevelopment ? 50 : 10, // 50 in dev, 10 in prod per minute
    windowMs: 60_000, // 1 minute
    keyPrefix: "auth",
  },

  /** Standard limit for auth endpoints */
  AUTH_STANDARD: {
    maxRequests: isDevelopment ? 100 : 20, // 100 in dev, 20 in prod per minute
    windowMs: 60_000, // 1 minute
    keyPrefix: "auth",
  },

  /** Limit for password recovery */
  PASSWORD_RECOVERY: {
    maxRequests: isDevelopment ? 20 : 5, // 20 in dev, 5 in prod per 15 minutes
    windowMs: 15 * 60_000, // 15 minutes
    keyPrefix: "recovery",
  },

  /** Limit for sign up */
  SIGN_UP: {
    maxRequests: isDevelopment ? 20 : 5, // 20 in dev, 5 in prod per hour
    windowMs: 60 * 60_000, // 1 hour
    keyPrefix: "signup",
  },

  /** General API limit */
  API_GENERAL: {
    maxRequests: isDevelopment ? 500 : 100, // 500 in dev, 100 in prod per minute
    windowMs: 60_000, // 1 minute
    keyPrefix: "api",
  },
} as const;

/**
 * Extract client IP from request
 *
 * Handles common proxy headers (X-Forwarded-For, X-Real-IP)
 */
export function getClientIP(request: Request): string {
  const headers = request.headers;

  // Check X-Forwarded-For (common with proxies/load balancers)
  const forwardedFor = headers.get("x-forwarded-for");
  if (forwardedFor) {
    // Take the first IP in the chain (client IP)
    const firstIP = forwardedFor.split(",")[0]?.trim();
    if (firstIP) return firstIP;
  }

  // Check X-Real-IP (nginx)
  const realIP = headers.get("x-real-ip");
  if (realIP) return realIP;

  // Check CF-Connecting-IP (Cloudflare)
  const cfIP = headers.get("cf-connecting-ip");
  if (cfIP) return cfIP;

  // Fallback to a generic key if no IP found
  return "unknown";
}

/**
 * Check rate limit for a request
 *
 * Uses Redis when available, falls back to in-memory.
 *
 * @example
 * const result = await checkRateLimit(request, RATE_LIMITS.AUTH_STRICT);
 * if (!result.allowed) {
 *   return rateLimitedResponse(result);
 * }
 */
export async function checkRateLimit(
  request: Request,
  config: RateLimitConfig
): Promise<RateLimitResult> {
  const ip = getClientIP(request);

  if (isRedisAvailable()) {
    return checkRedisRateLimit(ip, config);
  }

  return checkMemoryRateLimit(ip, config);
}

/**
 * Create a rate-limited response
 */
export function rateLimitedResponse(result: RateLimitResult): Response {
  const retryAfterSeconds = Math.ceil(result.retryAfterMs / 1000);

  return new Response(
    JSON.stringify({
      error: true,
      message: "Too many requests. Please try again later.",
      retryAfterSeconds,
    }),
    {
      status: 429,
      headers: {
        "Content-Type": "application/json",
        "Retry-After": String(retryAfterSeconds),
        "X-RateLimit-Remaining": "0",
        "X-RateLimit-Reset": String(Math.ceil(result.resetAt / 1000)),
      },
    }
  );
}

/**
 * Middleware-style rate limit check
 *
 * @example
 * const rateLimitResult = await withRateLimit(request, RATE_LIMITS.AUTH_STRICT);
 * if (rateLimitResult) return rateLimitResult; // Returns 429 if limited
 */
export async function withRateLimit(
  request: Request,
  config: RateLimitConfig
): Promise<Response | null> {
  const result = await checkRateLimit(request, config);

  if (!result.allowed) {
    return rateLimitedResponse(result);
  }

  return null;
}

/**
 * Reset rate limit for a specific IP
 */
export async function resetRateLimit(
  request: Request,
  keyPrefix?: string
): Promise<void> {
  const ip = getClientIP(request);
  const prefix = keyPrefix ?? "default";

  // Reset in Redis
  if (isRedisAvailable()) {
    try {
      await redis.del(REDIS_KEYS.rateLimit(prefix, ip));
    } catch {
      // Non-fatal
    }
  }

  // Also reset in memory store
  const fullKey = keyPrefix ? `${keyPrefix}:${ip}` : ip;
  memoryStore.delete(fullKey);
}

export { type RateLimitConfig, type RateLimitResult };
