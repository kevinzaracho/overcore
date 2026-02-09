import { logger } from "@/lib/logger";
import { buildSessionRemoval, COOKIE_NAMES } from "@/lib/cookieConfig";
import { parseCookies } from "../../../lib/parseCookies";
import prisma from "../../../lib/prisma";
import { to } from "@/lib/to";
import { withCookieResponse } from "../../../lib/withCookiesResponse";
import { invalidateSession } from "@/lib/sessionCache";

export async function POST(request: Request) {
  const cookies = parseCookies(request);
  const session = cookies.get(COOKIE_NAMES.session);

  const respondAndClear = (body: unknown, init?: ResponseInit) => {
    const response = withCookieResponse(body, init);
    response.cookies.delete(buildSessionRemoval());
    return response.finalize();
  };

  if (!session) {
    return respondAndClear(
      { error: true, message: "Not signed in" },
      { status: 400 }
    );
  }

  const [deleteErr] = await to(
    prisma.session.delete({
      where: { token: session.value },
    })
  );

  // Invalidate session in Redis cache
  await invalidateSession(session.value);

  if (deleteErr) {
    logger.error("[logout] Error deleting session:", deleteErr);
    // Still clear the cookie even if DB delete fails
    return respondAndClear({ success: true });
  }

  return respondAndClear({ success: true });
}
