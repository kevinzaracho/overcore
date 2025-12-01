import { buildSessionCookie, COOKIE_NAMES } from "@/lib/cookieConfig";
import { ZodError, treeifyError } from "zod";
import { EasySignInUseSchema, type EasySignInUseData } from "@shared/schemas";
import { SESSION_DURATION_MS, getExpirationDate } from "@shared/constants";
import { parseCookies } from "../../../../../lib/parseCookies";
import prisma from "../../../../../lib/prisma";
import { RATE_LIMITS, withRateLimit } from "../../../../../lib/rate-limit";
import { to } from "../../../../../lib/to";
import { withCookieResponse } from "../../../../../lib/withCookiesResponse";

export async function POST(request: Request) {
  // Rate limiting: 5 easy sign-in attempts per minute
  const rateLimitResponse = withRateLimit(request, RATE_LIMITS.AUTH_STRICT);
  if (rateLimitResponse) return rateLimitResponse;

  const responseWithCookies = parseCookies(request);

  const cookieEasySignIn = responseWithCookies.get(COOKIE_NAMES.easySignIn)?.value;

  if (!cookieEasySignIn) {
    return new Response(JSON.stringify({ easySignInAvailable: false }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  }

  const existingEasySignIn = await prisma.easySignIn.findUnique({
    where: { token: cookieEasySignIn },
    select: {
      emails: true,
      expiresAt: true,
      ua: true,
    },
  });

  if (!existingEasySignIn || existingEasySignIn.expiresAt < new Date()) {
    return new Response(JSON.stringify({ easySignInAvailable: false }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  }

  const users = await prisma.user.findMany({
    where: { email: { in: existingEasySignIn.emails } },
    select: {
      avatarFilename: true,
      email: true,
      id: true,
      username: true,
    },
  });

  if (users.length === 0) {
    return new Response(JSON.stringify({ easySignInAvailable: false }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  }

  const [payloadError, body] = await to<EasySignInUseData>(
    request.json() as Promise<EasySignInUseData>
  );

  if (payloadError || !body) {
    return new Response(JSON.stringify({ error: true, message: "Invalid request payload" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const [validationError, parsedEasySignInBody] = await to(EasySignInUseSchema.parseAsync(body));

  if (validationError || !parsedEasySignInBody) {
    if (validationError instanceof ZodError) {
      const errorParsed = treeifyError(validationError);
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

  const user = users.find((user) => user.username === parsedEasySignInBody.username);

  if (!user) {
    return new Response(JSON.stringify({ easySignInAvailable: false }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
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

  // FIX: crear respuesta correctamente sin Response.json()
  const response = withCookieResponse({ success: true });

  response.cookies.set(buildSessionCookie(session.token, expires));

  return response.finalize();
}
