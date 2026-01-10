import { logger } from "@/lib/logger";
import { COOKIE_NAMES } from "@/lib/cookieConfig";
import { getAuth } from "@/lib/auth";
import { UAParser } from "ua-parser-js";
import { parseCookies } from "../../../lib/parseCookies";
import prisma from "../../../lib/prisma";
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
    logger.error("[easysignin] Error fetching user:", userErr);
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

  const [tokensErr, easySignInTokens] = await to(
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

  if (tokensErr) {
    logger.error("[easysignin] Error fetching tokens:", tokensErr);
    return Response.json(
      { error: true, message: "Unable to fetch easy sign-in data" },
      { status: 500 }
    );
  }

  const requestWithCookies = parseCookies(request);
  const cookieEasySignIn = requestWithCookies.get(COOKIE_NAMES.easySignIn)?.value;

  const toSend = (easySignInTokens ?? []).map((token) => {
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

  return Response.json(toSend, { status: 200 });
}
