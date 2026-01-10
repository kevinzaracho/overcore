import { logger } from "@/lib/logger";
import { buildSessionRemoval, COOKIE_NAMES } from "@/lib/cookieConfig";
import prisma from "@/lib/prisma";
import { to } from "@/lib/to";
import { parseCookies } from "../../../lib/parseCookies";
import { withCookieResponse } from "../../../lib/withCookiesResponse";

export async function GET(request: Request) {
  const cookies = parseCookies(request);
  const session = cookies.get(COOKIE_NAMES.session);

  if (!session) {
    return Response.json(
      { error: true, message: "No session" },
      { status: 401 }
    );
  }

  const [sessionErr, dbSession] = await to(
    prisma.session.findUnique({
      where: { token: session.value },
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
    await to(prisma.session.delete({ where: { token: session.value } }));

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
    // Clean up session for non-existent user (possibly deleted)
    await to(prisma.session.delete({ where: { token: session.value } }));

    const response = withCookieResponse(
      { error: true, message: "User not found" },
      { status: 401 }
    );
    response.cookies.delete(buildSessionRemoval());
    return response.finalize();
  }

  return Response.json({ success: true }, { status: 200 });
}
