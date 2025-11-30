import { buildSessionRemoval, COOKIE_NAMES } from "@/lib/cookieConfig";
import { getAuth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { success, unauthorized } from "../../../lib/response";
import { parseCookies } from "../../../lib/parseCookies";
import { withCookieResponse } from "../../../lib/withCookiesResponse";

export async function GET(request: Request) {
  const cookies = parseCookies(request);
  const session = cookies.get(COOKIE_NAMES.session);

  if (!session) {
    return unauthorized("No session");
  }

  const dbSession = await prisma.session.findUnique({
    where: { token: session.value },
    select: { userId: true, expiresAt: true },
  });

  if (!dbSession) {
    return unauthorized("Invalid session");
  }

  if (dbSession.expiresAt && dbSession.expiresAt.getTime() <= Date.now()) {
    try {
      await prisma.session.delete({ where: { token: session.value } });
    } catch {
      // ignore cleanup failures
    }

    const response = withCookieResponse({ error: true, message: "Session expired" }, { status: 401 });

    response.cookies.delete(buildSessionRemoval());

    return response.finalize();
  }

  const user = await prisma.user.findUnique({
    where: { id: dbSession.userId },
    select: { id: true },
  });

  if (!user) {
    return unauthorized("User not found");
  }

  return success({ success: true });
}
