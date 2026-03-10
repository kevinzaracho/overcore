import { logger } from "@/lib/logger";
import { customAlphabet } from "nanoid";
import { z, ZodError } from "zod";
import { sendEmail } from "@/lib/email";
import { hashPassword } from "@/lib/password";
import prisma from "@/lib/prisma";
import { RATE_LIMITS, withRateLimit } from "@/lib/rate-limit";
import { to } from "@/lib/to";
import { AdminSetupSchema } from "@shared/schemas";
import { VERIFICATION_CODE_EXPIRY_MS, getExpirationDate } from "@shared/constants";

import type { AdminSetupData } from "@shared/schemas";

/**
 * POST /api/admin/auth/setup
 *
 * Create the first admin account. This endpoint is ONLY available
 * when zero AdminUser records exist in the database.
 * Uses a transaction to prevent race conditions.
 */
export async function POST(request: Request) {
  const rateLimitResponse = await withRateLimit(request, RATE_LIMITS.SIGN_UP);
  if (rateLimitResponse) return rateLimitResponse;

  const [bodyErr, rawBody] = await to(request.json() as Promise<AdminSetupData>);

  if (bodyErr || !rawBody) {
    return Response.json(
      { error: true, message: "Invalid request body" },
      { status: 400 }
    );
  }

  const [parseErr, data] = await to(AdminSetupSchema.parseAsync(rawBody));

  if (parseErr || !data) {
    if (parseErr instanceof ZodError) {
      return Response.json(z.treeifyError(parseErr as ZodError<AdminSetupData>), { status: 400 });
    }
    return Response.json(
      { error: true, message: "Invalid setup data" },
      { status: 400 }
    );
  }

  // Use a transaction to atomically check count + create
  const result = await prisma.$transaction(async (tx) => {
    const adminCount = await tx.adminUser.count();

    if (adminCount > 0) {
      return { error: "ADMIN_EXISTS" as const };
    }

    const hashedPassword = await hashPassword(data.password);

    // Check if email/username already used
    const existingByEmail = await tx.adminUser.findUnique({
      where: { email: data.email },
      select: { id: true },
    });

    if (existingByEmail) {
      return { error: "EMAIL_TAKEN" as const };
    }

    const existingByUsername = await tx.adminUser.findUnique({
      where: { username: data.username },
      select: { id: true },
    });

    if (existingByUsername) {
      return { error: "USERNAME_TAKEN" as const };
    }

    // Create unverified admin user
    const admin = await tx.adminUser.create({
      data: {
        username: data.username,
        email: data.email,
        password: hashedPassword,
        emailVerified: false,
      },
    });

    // Create verification code
    const code = customAlphabet("0123456789", 6)();
    const expiresAt = getExpirationDate(VERIFICATION_CODE_EXPIRY_MS);

    await tx.adminRegisteredCode.create({
      data: {
        email: data.email,
        code,
        expiresAt,
      },
    });

    return { success: true as const, admin, code };
  });

  if ("error" in result) {
    if (result.error === "ADMIN_EXISTS") {
      return Response.json(
        { error: true, message: "An admin account already exists. Setup is disabled." },
        { status: 403 }
      );
    }
    if (result.error === "EMAIL_TAKEN") {
      return Response.json(
        { error: true, properties: { email: { errors: ["This email is already in use"] } } },
        { status: 400 }
      );
    }
    if (result.error === "USERNAME_TAKEN") {
      return Response.json(
        { error: true, properties: { username: { errors: ["This username is already in use"] } } },
        { status: 400 }
      );
    }
  }

  if (!("success" in result)) {
    return Response.json(
      { error: true, message: "Unable to process setup" },
      { status: 500 }
    );
  }

  // Send verification email
  const [mailErr] = await to(
    sendEmail({
      to: data.email,
      subject: "Overcore Admin — Verify your email",
      priority: "high",
      text: `Your admin verification PIN is ${result.code}. It will expire in 10 minutes.`,
      html: `<b>Your admin verification PIN is ${result.code}.</b><br>It will expire in 10 minutes.`,
    })
  );

  if (mailErr) {
    logger.error("[admin-setup] Error sending verification email:", mailErr);
    return Response.json(
      { error: true, message: "Account created but failed to send verification email. Try resending." },
      { status: 201 }
    );
  }

  return Response.json(
    { success: true, message: "Admin account created. Check your email for the verification code." },
    { status: 201 }
  );
}
