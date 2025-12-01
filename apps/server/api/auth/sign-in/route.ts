import { buildEasySignInCookie, buildSessionCookie, COOKIE_NAMES } from "@/lib/cookieConfig";
import { RATE_LIMITS, withRateLimit, resetRateLimit } from "@/lib/rate-limit";
import { ZodError } from "zod";
import z from "zod";
import { parseCookies } from "../../../lib/parseCookies";
import { verifyPassword } from "../../../lib/password";
import prisma from "../../../lib/prisma";
import { error, unauthorized, validationError as validationErr } from "../../../lib/response";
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

export async function POST(request: Request) {
  // Rate limiting: 5 attempts per minute per IP
  const rateLimitResponse = withRateLimit(request, RATE_LIMITS.AUTH_STRICT);
  if (rateLimitResponse) return rateLimitResponse;

  const [payloadError, loginData] = await to<LoginData>(request.json() as Promise<LoginData>);

  if (payloadError || !loginData) {
    return new Response(JSON.stringify({ error: true, message: "Invalid request payload" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const [validationError, parsedLoginData] = await to(LoginSchema.parseAsync(loginData));

  if (validationError || !parsedLoginData) {
    if (validationError instanceof ZodError) {
      const errorParsed = z.treeifyError(validationError);
      return new Response(
        JSON.stringify({
          error: true,
          message: "Validation failed",
          details: errorParsed,
        }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    return new Response(
      JSON.stringify({
        error: true,
        message: "Unable to validate credentials",
      }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  }

  // First find the user by email only
  const user = await prisma.user.findFirst({
    where: {
      email: parsedLoginData.email,
    },
    select: {
      id: true,
      password: true,
    },
  });

  if (!user) {
    return unauthorized("Invalid credentials");
  }

  // Verify password against hash
  const passwordValid = await verifyPassword(parsedLoginData.password, user.password);

  if (!passwordValid) {
    return unauthorized("Invalid credentials");
  }

  const [registeredCodeError, registeredCode] = await to(
    prisma.registeredCode.findUnique({
      where: { email: parsedLoginData.email },
    })
  );

  if (registeredCodeError) {
    return new Response(
      JSON.stringify({
        error: true,
        message: "Unable to check verification status",
      }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }

  if (registeredCode) {
    return new Response(
      JSON.stringify({
        error: true,
        message: "Please verify your email before signing in",
      }),
      { status: 403, headers: { "Content-Type": "application/json" } }
    );
  }

  const sessionToken = crypto.randomUUID();

  const expires = getExpirationDate(SESSION_DURATION_MS);

  const userAgent = request.headers.get("user-agent") || null;

  const [sessionError, session] = await to(
    prisma.session.create({
      data: {
        token: sessionToken,
        userId: user.id,
        expiresAt: expires,
        userAgent,
      },
      select: {
        token: true,
      },
    })
  );

  if (sessionError || !session) {
    return new Response(JSON.stringify({ error: true, message: "Unable to create session" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }

  const response = withCookieResponse({ success: true });

  response.cookies.set(buildSessionCookie(session.token, expires));

  if (parsedLoginData.easySignIn) {
    const expiresIn30Days = getExpirationDate(EASY_SIGNIN_DURATION_MS);
    const ua = request.headers.get("user-agent") || "unknown";

    const requestWithCookies = parseCookies(request);
    const cookieEasySignIn = requestWithCookies.get(COOKIE_NAMES.easySignIn)?.value;

    let token = cookieEasySignIn ?? crypto.randomUUID();

    let savedEasySignIn = cookieEasySignIn
      ? await prisma.easySignIn.findUnique({
          where: { token: cookieEasySignIn },
        })
      : null;

    if (!savedEasySignIn) {
      // Crear registro nuevo
      await prisma.easySignIn.create({
        data: {
          emails: [parsedLoginData.email],
          token,
          ua,
          expiresAt: expiresIn30Days,
        },
      });
    } else {
      // Actualizar registro existente, sin cambiar el token
      const updatedEmails = Array.from(new Set([...savedEasySignIn.emails, parsedLoginData.email]));

      await prisma.easySignIn.update({
        where: { token },
        data: {
          emails: updatedEmails,
          ua,
          expiresAt: expiresIn30Days,
        },
      });
    }

    response.cookies.set(
      buildEasySignInCookie(token, expiresIn30Days, EASY_SIGNIN_DURATION_SECONDS)
    );
  }

  // Reset rate limit on successful login
  resetRateLimit(request, RATE_LIMITS.AUTH_STRICT.keyPrefix);

  return response.finalize();
}
