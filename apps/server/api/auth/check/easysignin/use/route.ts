import { logger } from "@/lib/logger";
import { buildSessionCookie, COOKIE_NAMES } from "@/lib/cookieConfig";
import { ZodError, treeifyError } from "zod";
import { EasySignInUseSchema, type EasySignInUseData } from "@shared/schemas";
import { SESSION_DURATION_MS, getExpirationDate } from "@shared/constants";
import { parseCookies } from "../../../../../lib/parseCookies";
import prisma from "../../../../../lib/prisma";
import { RATE_LIMITS, withRateLimit } from "../../../../../lib/rate-limit";
import { to } from "../../../../../lib/to";
import { withCookieResponse } from "../../../../../lib/withCookiesResponse";
import { cacheSession } from "@/lib/sessionCache";
import type { EasySignInUnavailableReason } from "@shared/types";

export async function POST(request: Request) {
  // Rate limiting: 5 easy sign-in attempts per minute
  const rateLimitResponse = await withRateLimit(request, RATE_LIMITS.AUTH_STRICT);
  if (rateLimitResponse) return rateLimitResponse;

  const responseWithCookies = parseCookies(request);
  const cookieEasySignIn = responseWithCookies.get(COOKIE_NAMES.easySignIn)?.value;

  if (!cookieEasySignIn) {
    return Response.json({ easySignInAvailable: false, reason: "no_token" as EasySignInUnavailableReason }, { status: 200 });
  }

  const [tokenErr, existingEasySignIn] = await to(
    prisma.easySignIn.findUnique({
      where: { token: cookieEasySignIn },
      select: {
        emails: true,
        expiresAt: true,
        ua: true,
      },
    })
  );

  if (tokenErr) {
    logger.error("[easysignin/use] Error fetching token:", tokenErr);
    return Response.json({ easySignInAvailable: false, reason: "error" as EasySignInUnavailableReason }, { status: 200 });
  }

  if (!existingEasySignIn || existingEasySignIn.expiresAt < new Date()) {
    return Response.json({ easySignInAvailable: false, reason: "token_expired" as EasySignInUnavailableReason }, { status: 200 });
  }

  const [usersErr, users] = await to(
    prisma.user.findMany({
      where: { email: { in: existingEasySignIn.emails } },
      select: {
        avatarFilename: true,
        email: true,
        id: true,
        username: true,
      },
    })
  );

  if (usersErr) {
    logger.error("[easysignin/use] Error fetching users:", usersErr);
    return Response.json({ easySignInAvailable: false, reason: "error" as EasySignInUnavailableReason }, { status: 200 });
  }

  if (!users || users.length === 0) {
    return Response.json({ easySignInAvailable: false, reason: "user_deleted" as EasySignInUnavailableReason }, { status: 200 });
  }

  const [payloadErr, body] = await to(request.json() as Promise<EasySignInUseData>);

  if (payloadErr || !body) {
    return Response.json(
      { error: true, message: "Invalid request payload" },
      { status: 400 }
    );
  }

  const [validationErr, parsedBody] = await to(EasySignInUseSchema.parseAsync(body));

  if (validationErr || !parsedBody) {
    if (validationErr instanceof ZodError) {
      return Response.json(
        {
          error: true,
          message: "Validation failed",
          details: treeifyError(validationErr),
        },
        { status: 400 }
      );
    }
    return Response.json(
      { error: true, message: "Unable to validate credentials" },
      { status: 400 }
    );
  }

  const user = users.find((u) => u.username === parsedBody.username);

  if (!user) {
    return Response.json({ easySignInAvailable: false, reason: "user_deleted" as EasySignInUnavailableReason }, { status: 200 });
  }

  // Create session
  const sessionToken = crypto.randomUUID();
  const expiresAt = getExpirationDate(SESSION_DURATION_MS);
  const userAgent = request.headers.get("user-agent") || null;

  const [sessionErr, session] = await to(
    prisma.session.create({
      data: {
        token: sessionToken,
        userId: user.id,
        expiresAt,
        userAgent,
      },
      select: { token: true },
    })
  );

  if (sessionErr || !session) {
    logger.error("[easysignin/use] Error creating session:", sessionErr);
    return Response.json(
      { error: true, message: "Unable to create session" },
      { status: 500 }
    );
  }

  // Cache session in Redis
  await cacheSession(session.token, user.id, expiresAt);

  const response = withCookieResponse({ success: true });
  response.cookies.set(buildSessionCookie(session.token, expiresAt));

  return response.finalize();
}
