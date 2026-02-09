import { logger } from "@/lib/logger";
import { buildSessionRemoval, COOKIE_NAMES } from "@/lib/cookieConfig";
import prisma from "@/lib/prisma";
import { to } from "@/lib/to";
import { parseCookies } from "../../../lib/parseCookies";
import { withCookieResponse } from "../../../lib/withCookiesResponse";
import {
  getCachedSession,
  cacheSession,
  invalidateSession,
  isUserCached,
  cacheUserExists,
} from "@/lib/sessionCache";

export async function GET(request: Request) {
  const cookies = parseCookies(request);
  const session = cookies.get(COOKIE_NAMES.session);

  if (!session) {
    return Response.json(
      { error: true, message: "No session" },
      { status: 401 }
    );
  }

  const token = session.value;

  // ── 1. Try Redis cache first ──────────────────────────────────
  const cached = await getCachedSession(token);

  if (cached) {
    // Verify user still exists (also cached)
    const userKnown = await isUserCached(cached.userId);

    if (userKnown) {
      return Response.json({ success: true }, { status: 200 });
    }

    // User not in cache — verify in DB
    const [userErr, user] = await to(
      prisma.user.findUnique({
        where: { id: cached.userId },
        select: { id: true },
      })
    );

    if (userErr) {
      logger.error("[check] Error fetching user:", userErr);
      return Response.json(
        { error: true, message: "Unable to verify session" },
        { status: 500 }
      );
    }

    if (!user) {
      await invalidateSession(token, cached.userId);
      await to(prisma.session.delete({ where: { token } }));
      const response = withCookieResponse(
        { error: true, message: "User not found" },
        { status: 401 }
      );
      response.cookies.delete(buildSessionRemoval());
      return response.finalize();
    }

    await cacheUserExists(user.id);
    return Response.json({ success: true }, { status: 200 });
  }

  // ── 2. Redis miss — fallback to PostgreSQL ────────────────────
  const [sessionErr, dbSession] = await to(
    prisma.session.findUnique({
      where: { token },
      select: { userId: true, expiresAt: true },
    })
  );

  if (sessionErr) {
    logger.error("[check] Error fetching session:", sessionErr);
    return Response.json(
      { error: true, message: "Unable to verify session" },
      { status: 500 }
    );
  }

  if (!dbSession) {
    return Response.json(
      { error: true, message: "Invalid session" },
      { status: 401 }
    );
  }

  if (dbSession.expiresAt && dbSession.expiresAt.getTime() <= Date.now()) {
    // Clean up expired session
    await to(prisma.session.delete({ where: { token } }));
    await invalidateSession(token, dbSession.userId);

    const response = withCookieResponse(
      { error: true, message: "Session expired" },
      { status: 401 }
    );
    response.cookies.delete(buildSessionRemoval());
    return response.finalize();
  }

  const [userErr, user] = await to(
    prisma.user.findUnique({
      where: { id: dbSession.userId },
      select: { id: true },
    })
  );

  if (userErr) {
    logger.error("[check] Error fetching user:", userErr);
    return Response.json(
      { error: true, message: "Unable to verify session" },
      { status: 500 }
    );
  }

  if (!user) {
    await to(prisma.session.delete({ where: { token } }));
    await invalidateSession(token, dbSession.userId);

    const response = withCookieResponse(
      { error: true, message: "User not found" },
      { status: 401 }
    );
    response.cookies.delete(buildSessionRemoval());
    return response.finalize();
  }

  // Populate Redis cache for next time
  await cacheSession(token, dbSession.userId, dbSession.expiresAt);
  await cacheUserExists(dbSession.userId);

  return Response.json({ success: true }, { status: 200 });
}
