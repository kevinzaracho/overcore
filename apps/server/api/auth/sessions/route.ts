import { COOKIE_NAMES } from "@/lib/cookieConfig";
import { getAuth } from "@/lib/auth";
import { UAParser } from "ua-parser-js";
import { parseCookies } from "@/lib/parseCookies";
import prisma from "@/lib/prisma";
import { success, unauthorized, notFound } from "@/lib/response";

export async function GET(request: Request) {
  const auth = await getAuth(request);

  if (!auth.authenticated) {
    return unauthorized();
  }

  const user = await prisma.user.findUnique({
    where: { id: auth.userId },
    select: { email: true },
  });

  if (!user) {
    return notFound("User not found");
  }

  // Get active sessions
  const sessions = await prisma.session.findMany({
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
  });

  const requestWithCookies = parseCookies(request);
  const currentSessionToken = requestWithCookies.get(COOKIE_NAMES.session)?.value;

  const sessionsToSend = sessions.map((session) => {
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
  const easySignInTokens = await prisma.easySignIn.findMany({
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
  });

  const cookieEasySignIn = requestWithCookies.get(COOKIE_NAMES.easySignIn)?.value;

  const easySignInsToSend = easySignInTokens.map((token) => {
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

  return success({
    sessions: sessionsToSend,
    easySignIns: easySignInsToSend,
  });
}
