import { logger } from "@/lib/logger";
import { z, ZodError } from "zod";
import { buildAdminSessionCookie } from "@/lib/cookieConfig";
import { RATE_LIMITS, withRateLimit } from "@/lib/rate-limit";
import { verifyPassword } from "@/lib/password";
import prisma from "@/lib/prisma";
import { to } from "@/lib/to";
import { withCookieResponse } from "@/lib/withCookiesResponse";
import { cacheAdminSession } from "@/lib/admin-auth";
import { AdminLoginSchema } from "@shared/schemas";
import { SESSION_DURATION_MS, getExpirationDate } from "@shared/constants";

import type { AdminLoginData } from "@shared/schemas";

/**
 * POST /api/admin/auth/sign-in
 *
 * Admin login with email + password.
 * Requires email to be verified.
 */
export async function POST(request: Request) {
  const rateLimitResponse = await withRateLimit(request, RATE_LIMITS.AUTH_STRICT);
  if (rateLimitResponse) return rateLimitResponse;

  const [bodyErr, rawBody] = await to(request.json() as Promise<AdminLoginData>);

  if (bodyErr || !rawBody) {
    return Response.json(
      { error: true, message: "Invalid request body" },
      { status: 400 }
    );
  }

  const [parseErr, data] = await to(AdminLoginSchema.parseAsync(rawBody));

  if (parseErr || !data) {
    if (parseErr instanceof ZodError) {
      return Response.json(z.treeifyError(parseErr as ZodError<AdminLoginData>), { status: 400 });
    }
    return Response.json(
      { error: true, message: "Invalid login data" },
      { status: 400 }
    );
  }

  // Find admin by email
  const [userErr, admin] = await to(
    prisma.adminUser.findUnique({
      where: { email: data.email },
      select: { id: true, password: true, emailVerified: true },
    })
  );

  if (userErr) {
    logger.error("[admin-sign-in] Error fetching admin:", userErr);
    return Response.json(
      { error: true, message: "Unable to process login" },
      { status: 500 }
    );
  }

  if (!admin) {
    return Response.json(
      { error: true, message: "Invalid credentials" },
      { status: 401 }
    );
  }

  // Check email verified
  if (!admin.emailVerified) {
    return Response.json(
      { error: true, code: "EMAIL_NOT_VERIFIED", message: "Please verify your email before signing in" },
      { status: 403 }
    );
  }

  // Verify password
  const [verifyErr, passwordValid] = await to(
    verifyPassword(data.password, admin.password)
  );

  if (verifyErr) {
    logger.error("[admin-sign-in] Error verifying password:", verifyErr);
    return Response.json(
      { error: true, message: "Unable to process login" },
      { status: 500 }
    );
  }

  if (!passwordValid) {
    return Response.json(
      { error: true, message: "Invalid credentials" },
      { status: 401 }
    );
  }

  // Create session
  const sessionToken = crypto.randomUUID();
  const expiresAt = getExpirationDate(SESSION_DURATION_MS);
  const userAgent = request.headers.get("user-agent") || null;

  const [sessionErr, session] = await to(
    prisma.adminSession.create({
      data: {
        token: sessionToken,
        adminUserId: admin.id,
        expiresAt,
        userAgent,
      },
      select: { token: true },
    })
  );

  if (sessionErr || !session) {
    logger.error("[admin-sign-in] Error creating session:", sessionErr);
    return Response.json(
      { error: true, message: "Unable to create session" },
      { status: 500 }
    );
  }

  // Cache in Redis
  await cacheAdminSession(session.token, admin.id, expiresAt);

  const response = withCookieResponse({ success: true });
  response.cookies.set(buildAdminSessionCookie(session.token, expiresAt));

  return response;
}
