import { logger } from "@/lib/logger";
import { buildSessionCookie } from "@/lib/cookieConfig";
import { ZodError } from "zod";
import z from "zod";
import { SESSION_DURATION_MS, getExpirationDate } from "@shared/constants";
import prisma from "../../../../lib/prisma";
import { to } from "../../../../lib/to";
import { withCookieResponse } from "../../../../lib/withCookiesResponse";
import { ConfirmSignUpSchema } from "@shared/schemas";
import type { ConfirmSignUpData } from "@shared/schemas";
import { cacheSession } from "@/lib/sessionCache";

export async function POST(request: Request) {
  const { searchParams } = new URL(request.url);

  const [parseErr, parsedData] = await to(
    ConfirmSignUpSchema.parseAsync({
      email: searchParams.get("email"),
      code: searchParams.get("code"),
    } as ConfirmSignUpData)
  );

  if (parseErr || !parsedData) {
    if (parseErr instanceof ZodError) {
      return Response.json(
        {
          error: true,
          message: "Error parsing confirmation data",
          details: z.treeifyError(parseErr as ZodError<ConfirmSignUpData>),
        },
        { status: 400 }
      );
    }

    return Response.json(
      {
        error: true,
        message: parseErr?.message ?? "Invalid confirmation data",
      },
      { status: 400 }
    );
  }

  // Find user first
  const [userErr, user] = await to(
    prisma.user.findUnique({
      where: { email: parsedData.email },
      select: { email: true, id: true },
    })
  );

  if (userErr) {
    logger.error("[confirm] Error fetching user:", userErr);
    return Response.json(
      { error: true, message: "Unable to verify code" },
      { status: 500 }
    );
  }

  if (!user) {
    return Response.json(
      { error: true, message: "User not found" },
      { status: 404 }
    );
  }

  // Find verification code
  const [codeErr, registeredCode] = await to(
    prisma.registeredCode.findUnique({
      where: { email: parsedData.email },
    })
  );

  if (codeErr) {
    logger.error("[confirm] Error fetching code:", codeErr);
    return Response.json(
      { error: true, message: "Unable to verify code" },
      { status: 500 }
    );
  }

  if (!registeredCode) {
    return Response.json(
      { error: true, message: "No pending verification found" },
      { status: 400 }
    );
  }

  // Check if code matches
  if (registeredCode.code !== parsedData.code) {
    return Response.json(
      { error: true, message: "Invalid code" },
      { status: 400 }
    );
  }

  // Check if code is expired
  if (new Date() > registeredCode.expiresAt) {
    return Response.json(
      { error: true, message: "Code expired" },
      { status: 400 }
    );
  }

  // Generate session data
  const sessionToken = crypto.randomUUID();
  const expiresAt = getExpirationDate(SESSION_DURATION_MS);
  const userAgent = request.headers.get("user-agent") || null;

  // Use transaction to delete code and create session atomically
  const [transactionErr, session] = await to(
    prisma.$transaction(async (tx) => {
      // Delete verification code
      await tx.registeredCode.delete({
        where: { email: parsedData.email },
      });

      // Create session
      const newSession = await tx.session.create({
        data: {
          token: sessionToken,
          userId: user.id,
          expiresAt,
          userAgent,
        },
        select: { token: true },
      });

      return newSession;
    })
  );

  if (transactionErr || !session) {
    logger.error("[confirm] Transaction error:", transactionErr);
    return Response.json(
      { error: true, message: "Unable to complete verification" },
      { status: 500 }
    );
  }

  // Cache session in Redis
  await cacheSession(session.token, user.id, expiresAt);

  const response = withCookieResponse({ success: true });
  response.cookies.set(buildSessionCookie(session.token, expiresAt));

  return response.finalize();
}
