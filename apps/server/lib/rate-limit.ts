/**
 * Rate Limiter - In-memory sliding window rate limiting
 *
 * Protects endpoints from brute force attacks by limiting
 * requests per IP/key within a time window.
 *
 * Note: For production with multiple server instances,
 * consider using Redis-based rate limiting.
 */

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

class RateLimiter {
  private store = new Map<string, RateLimitEntry>();
  private cleanupInterval: ReturnType<typeof setInterval> | null = null;

  constructor() {
    // Clean up expired entries every minute
    this.cleanupInterval = setInterval(() => this.cleanup(), 60_000);
  }

  /**
   * Check if a request should be allowed
   */
  check(key: string, config: RateLimitConfig): RateLimitResult {
    const now = Date.now();
    const fullKey = config.keyPrefix ? `${config.keyPrefix}:${key}` : key;

    const entry = this.store.get(fullKey);

    // No existing entry or expired - allow and create new entry
    if (!entry || now >= entry.resetAt) {
      const resetAt = now + config.windowMs;
      this.store.set(fullKey, {
        count: 1,
        resetAt,
      });

      return {
        allowed: true,
        remaining: config.maxRequests - 1,
        resetAt,
        retryAfterMs: 0,
      };
    }

    // Entry exists and not expired
    if (entry.count >= config.maxRequests) {
      // Rate limited
      return {
        allowed: false,
        remaining: 0,
        resetAt: entry.resetAt,
        retryAfterMs: entry.resetAt - now,
      };
    }

    // Allow and increment
    entry.count++;
    this.store.set(fullKey, entry);

    return {
      allowed: true,
      remaining: config.maxRequests - entry.count,
      resetAt: entry.resetAt,
      retryAfterMs: 0,
    };
  }

  /**
   * Reset rate limit for a specific key
   */
  reset(key: string, keyPrefix?: string): void {
    const fullKey = keyPrefix ? `${keyPrefix}:${key}` : key;
    this.store.delete(fullKey);
  }

  /**
   * Clean up expired entries
   */
  private cleanup(): void {
    const now = Date.now();
    for (const [key, entry] of this.store.entries()) {
      if (now >= entry.resetAt) {
        this.store.delete(key);
      }
    }
  }

  /**
   * Stop the cleanup interval (for graceful shutdown)
   */
  destroy(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
      this.cleanupInterval = null;
    }
    this.store.clear();
  }
}

// Global rate limiter instance
const rateLimiter = new RateLimiter();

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
 * @example
 * const result = checkRateLimit(request, RATE_LIMITS.AUTH_STRICT);
 * if (!result.allowed) {
 *   return rateLimitedResponse(result);
 * }
 */
export function checkRateLimit(
  request: Request,
  config: RateLimitConfig
): RateLimitResult {
  const ip = getClientIP(request);
  return rateLimiter.check(ip, config);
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
 * const rateLimitResult = withRateLimit(request, RATE_LIMITS.AUTH_STRICT);
 * if (rateLimitResult) return rateLimitResult; // Returns 429 if limited
 */
export function withRateLimit(
  request: Request,
  config: RateLimitConfig
): Response | null {
  const result = checkRateLimit(request, config);

  if (!result.allowed) {
    return rateLimitedResponse(result);
  }

  return null;
}

/**
 * Reset rate limit for a specific IP (useful after successful login)
 */
export function resetRateLimit(
  request: Request,
  keyPrefix?: string
): void {
  const ip = getClientIP(request);
  rateLimiter.reset(ip, keyPrefix);
}

export { rateLimiter, type RateLimitConfig, type RateLimitResult };
