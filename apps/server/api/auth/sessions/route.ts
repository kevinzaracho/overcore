import { logger } from "@/lib/logger";
import { COOKIE_NAMES } from "@/lib/cookieConfig";
import { getAuth } from "@/lib/auth";
import { UAParser } from "ua-parser-js";
import { parseCookies } from "@/lib/parseCookies";
import prisma from "@/lib/prisma";
import { to } from "@/lib/to";

export async function GET(request: Request) {
  const auth = await getAuth(request);

  if (!auth.authenticated) {
    return Response.json(
      { error: true, message: "Not authenticated" },
      { status: 401 }
    );
  }

  const [userErr, user] = await to(
    prisma.user.findUnique({
      where: { id: auth.userId },
      select: { email: true },
    })
  );

  if (userErr) {
    logger.error("[sessions] Error fetching user:", userErr);
    return Response.json(
      { error: true, message: "Unable to fetch user data" },
      { status: 500 }
    );
  }

  if (!user) {
    return Response.json(
      { error: true, message: "User not found" },
      { status: 404 }
    );
  }

  // Get active sessions
  const [sessionsErr, sessions] = await to(
    prisma.session.findMany({
      where: {
        userId: auth.userId,
        expiresAt: { gt: new Date() },
      },
      select: {
        id: true,
        createdAt: true,
        expiresAt: true,
        userAgent: true,
        token: true,
      },
      orderBy: { createdAt: "desc" },
    })
  );

  if (sessionsErr) {
    logger.error("[sessions] Error fetching sessions:", sessionsErr);
    return Response.json(
      { error: true, message: "Unable to fetch sessions" },
      { status: 500 }
    );
  }

  const requestWithCookies = parseCookies(request);
  const currentSessionToken = requestWithCookies.get(COOKIE_NAMES.session)?.value;

  const sessionsToSend = (sessions ?? []).map((session) => {
    const ua = session.userAgent ? new UAParser(session.userAgent).getResult() : null;

    return {
      id: session.id,
      createdAt: session.createdAt,
      expiresAt: session.expiresAt,
      deviceModel: ua?.device.model || "Unknown device",
      browser: ua?.browser.name || "Unknown browser",
      os: ua?.os.name || "Unknown OS",
      thisDevice: session.token === currentSessionToken,
    };
  });

  // Get easy sign-in tokens
  const [easySignInErr, easySignInTokens] = await to(
    prisma.easySignIn.findMany({
      where: {
        emails: { has: user.email },
        expiresAt: { gt: new Date() },
      },
      select: {
        id: true,
        emails: true,
        createdAt: true,
        expiresAt: true,
        ua: true,
        token: true,
      },
      orderBy: { createdAt: "desc" },
    })
  );

  if (easySignInErr) {
    logger.error("[sessions] Error fetching easy sign-ins:", easySignInErr);
    return Response.json(
      { error: true, message: "Unable to fetch easy sign-in data" },
      { status: 500 }
    );
  }

  const cookieEasySignIn = requestWithCookies.get(COOKIE_NAMES.easySignIn)?.value;

  const easySignInsToSend = (easySignInTokens ?? []).map((token) => {
    const ua = new UAParser(token.ua).getResult();

    return {
      id: token.id,
      ...(token.emails.length > 1 ? { shareWithEmailsCount: token.emails.length } : {}),
      createdAt: token.createdAt,
      expiresAt: token.expiresAt,
      deviceModel: ua.device.model || "Unknown device",
      browser: ua.browser.name || "Unknown browser",
      os: ua.os.name || "Unknown OS",
      thisDevice: token.token === cookieEasySignIn,
    };
  });

  return Response.json(
    {
      sessions: sessionsToSend,
      easySignIns: easySignInsToSend,
    },
    { status: 200 }
  );
}
