import { minioClient } from "./minioClient.ts";
import { logger } from "./logger.ts";
import prisma from "./prisma.ts";
import { to } from "./to.ts";
import { redis, isRedisAvailable, REDIS_KEYS } from "./redis.ts";

const AVATAR_BUCKET = "avatar";

/**
 * Presigned URL TTL: 7 days.
 * We regenerate when there's less than 1 day left (safety margin).
 */
const PRESIGNED_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days
const REFRESH_MARGIN_SECONDS = 60 * 60 * 24 * 1; // 1 day in seconds

interface CachedAvatarUrl {
  url: string;
  expiresAt: number; // Unix timestamp in ms
}

/**
 * Returns a presigned URL for the given avatar filename.
 *
 * Cache hierarchy:
 * 1. Redis (primary) — fastest, auto-expires with TTL
 * 2. PostgreSQL PresignedUrlCache (fallback) — used if Redis is unavailable
 * 3. Generate fresh from MinIO — if no cache hit
 */
export async function getAvatarUrl(
  filename: string
): Promise<string | null> {
  // ── 1. Try Redis cache first ──────────────────────────────────
  if (isRedisAvailable()) {
    try {
      const raw = await redis.get(REDIS_KEYS.avatarUrl(filename));
      if (raw) {
        const cached = JSON.parse(raw) as CachedAvatarUrl;
        // Check if still valid with safety margin
        if (cached.expiresAt - Date.now() > REFRESH_MARGIN_SECONDS * 1000) {
          return cached.url;
        }
        // Close to expiring — fall through to regenerate
      }
    } catch (err) {
      logger.error("[avatarUrl] Redis read error:", err);
      // Fall through to DB fallback
    }
  }

  // ── 2. Try PostgreSQL cache (fallback) ────────────────────────
  const [cacheErr, cached] = await to(
    prisma.presignedUrlCache.findUnique({
      where: { filename },
      select: { url: true, expiresAt: true },
    })
  );

  if (cacheErr) {
    logger.error("[avatarUrl] Error reading DB cache:", cacheErr);
  }

  if (cached && cached.expiresAt.getTime() - Date.now() > REFRESH_MARGIN_SECONDS * 1000) {
    // Found in DB, populate Redis for next time
    if (isRedisAvailable()) {
      const data: CachedAvatarUrl = { url: cached.url, expiresAt: cached.expiresAt.getTime() };
      const ttl = Math.max(1, Math.floor((cached.expiresAt.getTime() - Date.now()) / 1000));
      redis.set(REDIS_KEYS.avatarUrl(filename), JSON.stringify(data), "EX", ttl).catch(() => {});
    }
    return cached.url;
  }

  // ── 3. Generate fresh presigned URL ──────────────────────────
  const [urlErr, url] = await to(
    minioClient.presignedGetObject(AVATAR_BUCKET, filename, PRESIGNED_TTL_SECONDS)
  );

  if (urlErr || !url) {
    logger.error("[avatarUrl] Error generating presigned URL:", urlErr);
    return null;
  }

  const expiresAt = new Date(Date.now() + PRESIGNED_TTL_SECONDS * 1000);

  // ── 4. Cache in Redis (primary) ──────────────────────────────
  if (isRedisAvailable()) {
    const data: CachedAvatarUrl = { url, expiresAt: expiresAt.getTime() };
    redis
      .set(REDIS_KEYS.avatarUrl(filename), JSON.stringify(data), "EX", PRESIGNED_TTL_SECONDS)
      .catch((err) => logger.error("[avatarUrl] Redis write error:", err));
  }

  // ── 5. Also cache in PostgreSQL (fallback, fire-and-forget) ──
  to(
    prisma.presignedUrlCache.upsert({
      where: { filename },
      create: { filename, bucket: AVATAR_BUCKET, url, expiresAt },
      update: { url, expiresAt },
    })
  ).then(([upsertErr]) => {
    if (upsertErr) {
      logger.error("[avatarUrl] Error upserting DB cache:", upsertErr);
    }
  });

  return url;
}

/**
 * Convenience: resolves avatar URLs for a batch of filenames.
 * Deduplicates filenames so the same avatar is only resolved once.
 */
export async function getAvatarUrls(
  filenames: (string | null | undefined)[]
): Promise<Map<string, string>> {
  const unique = [...new Set(filenames.filter(Boolean))] as string[];
  const results = new Map<string, string>();

  await Promise.all(
    unique.map(async (filename) => {
      const url = await getAvatarUrl(filename);
      if (url) {
        results.set(filename, url);
      }
    })
  );

  return results;
}
