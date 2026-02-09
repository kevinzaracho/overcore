import { logger } from "@/lib/logger";
import { buildEasySignInCookie, buildSessionCookie, COOKIE_NAMES } from "@/lib/cookieConfig";
import { RATE_LIMITS, withRateLimit, resetRateLimit } from "@/lib/rate-limit";
import { ZodError } from "zod";
import z from "zod";
import { parseCookies } from "../../../lib/parseCookies";
import { verifyPassword } from "../../../lib/password";
import prisma from "../../../lib/prisma";
import { to } from "../../../lib/to";
import { withCookieResponse } from "../../../lib/withCookiesResponse";
import { LoginSchema } from "@shared/schemas";
import type { LoginData } from "@shared/schemas";
import {
  SESSION_DURATION_MS,
  EASY_SIGNIN_DURATION_MS,
  EASY_SIGNIN_DURATION_SECONDS,
  getExpirationDate,
} from "@shared/constants";
import { cacheSession } from "@/lib/sessionCache";

export async function POST(request: Request) {
  // Rate limiting: 5 attempts per minute per IP
  const rateLimitResponse = await withRateLimit(request, RATE_LIMITS.AUTH_STRICT);
  if (rateLimitResponse) return rateLimitResponse;

  const [payloadError, loginData] = await to(request.json() as Promise<LoginData>);

  if (payloadError || !loginData) {
    return Response.json(
      { error: true, message: "Invalid request payload" },
      { status: 400 }
    );
  }

  // Find user by email
  const [validationError, parsedLoginData] = await to(LoginSchema.parseAsync(loginData));

  if (validationError || !parsedLoginData) {
    if (validationError instanceof ZodError) {
      return Response.json(
        {
          error: true,
          message: "Validation failed",
          details: z.treeifyError(validationError),
        },
        { status: 400 }
      );
    }
    return Response.json(
      { error: true, message: "Unable to validate credentials" },
      { status: 400 }
    );
  }

  // Determine if identifier is an email or username
  const isEmail = parsedLoginData.identifier.includes("@");
  
  // Find user by email or username
  const [userErr, user] = await to(
    prisma.user.findFirst({
      where: isEmail
        ? { email: parsedLoginData.identifier }
        : { username: parsedLoginData.identifier },
      select: { id: true, email: true, password: true },
    })
  );

  if (userErr) {
    logger.error("[sign-in] Error fetching user:", userErr);
    return Response.json(
      { error: true, message: "Unable to process login" },
      { status: 500 }
    );
  }

  if (!user) {
    return Response.json(
      { error: true, message: "Invalid credentials" },
      { status: 401 }
    );
  }

  // Verify password
  const [verifyErr, passwordValid] = await to(
    verifyPassword(parsedLoginData.password, user.password)
  );

  if (verifyErr) {
    logger.error("[sign-in] Error verifying password:", verifyErr);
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

  // Check if user has pending verification
  const [codeErr, registeredCode] = await to(
    prisma.registeredCode.findUnique({
      where: { email: user.email },
    })
  );

  if (codeErr) {
    logger.error("[sign-in] Error checking verification status:", codeErr);
    return Response.json(
      { error: true, message: "Unable to check verification status" },
      { status: 500 }
    );
  }

  if (registeredCode) {
    // Return specific error code so frontend can redirect to verification page
    return Response.json(
      { 
        error: true, 
        code: "EMAIL_NOT_VERIFIED",
        message: "Please verify your email before signing in",
        email: user.email,
        resendBlocked: registeredCode.resendBlocked,
      },
      { status: 403 }
    );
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
    logger.error("[sign-in] Error creating session:", sessionErr);
    return Response.json(
      { error: true, message: "Unable to create session" },
      { status: 500 }
    );
  }

  // Cache session in Redis
  await cacheSession(session.token, user.id, expiresAt);

  const response = withCookieResponse({ success: true });
  response.cookies.set(buildSessionCookie(session.token, expiresAt));

  // Handle easy sign-in
  if (parsedLoginData.easySignIn) {
    const expiresIn30Days = getExpirationDate(EASY_SIGNIN_DURATION_MS);
    const ua = request.headers.get("user-agent") || "unknown";

    const requestWithCookies = parseCookies(request);
    const cookieEasySignIn = requestWithCookies.get(COOKIE_NAMES.easySignIn)?.value;

    const token = cookieEasySignIn ?? crypto.randomUUID();

    const [easySignInErr, savedEasySignIn] = cookieEasySignIn
      ? await to(prisma.easySignIn.findUnique({ where: { token: cookieEasySignIn } }))
      : [null, null];

    if (easySignInErr) {
      logger.error("[sign-in] Error fetching easy sign-in:", easySignInErr);
      // Continue without easy sign-in - non-critical
    } else if (!savedEasySignIn) {
      // Create new easy sign-in
      const [createErr] = await to(
        prisma.easySignIn.create({
          data: {
            emails: [user.email],
            token,
            ua,
            expiresAt: expiresIn30Days,
          },
        })
      );
      if (createErr) {
        logger.error("[sign-in] Error creating easy sign-in:", createErr);
      } else {
        response.cookies.set(
          buildEasySignInCookie(token, expiresIn30Days, EASY_SIGNIN_DURATION_SECONDS)
        );
      }
    } else {
      // Update existing easy sign-in
      const updatedEmails = Array.from(
        new Set([...savedEasySignIn.emails, user.email])
      );

      const [updateErr] = await to(
        prisma.easySignIn.update({
          where: { token },
          data: {
            emails: updatedEmails,
            ua,
            expiresAt: expiresIn30Days,
          },
        })
      );
      if (updateErr) {
        logger.error("[sign-in] Error updating easy sign-in:", updateErr);
      } else {
        response.cookies.set(
          buildEasySignInCookie(token, expiresIn30Days, EASY_SIGNIN_DURATION_SECONDS)
        );
      }
    }
  }

  // Reset rate limit on successful login
  await resetRateLimit(request, RATE_LIMITS.AUTH_STRICT.keyPrefix);

  return response.finalize();
}
