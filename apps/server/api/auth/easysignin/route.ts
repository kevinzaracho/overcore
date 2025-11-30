import { COOKIE_NAMES } from "@/lib/cookieConfig";
import { getAuth } from "@/lib/auth";
import { UAParser } from "ua-parser-js";
import { parseCookies } from "../../../lib/parseCookies";
import prisma from "../../../lib/prisma";
import { success, unauthorized, notFound } from "../../../lib/response";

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

  const requestWithCookies = parseCookies(request);

  const cookieEasySignIn = requestWithCookies.get(COOKIE_NAMES.easySignIn)?.value;

  const toSend = easySignInTokens.map((token) => {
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

  return success(toSend);
}
