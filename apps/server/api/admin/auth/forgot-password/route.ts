import { logger } from "@/lib/logger";
import { customAlphabet } from "nanoid";
import { z, ZodError } from "zod";
import { sendEmail } from "@/lib/email";
import prisma from "@/lib/prisma";
import { RATE_LIMITS, withRateLimit } from "@/lib/rate-limit";
import { to } from "@/lib/to";
import { AdminForgotPasswordSchema } from "@shared/schemas";
import { RECOVERY_CODE_EXPIRY_MS, getExpirationDate } from "@shared/constants";

import type { AdminForgotPasswordData } from "@shared/schemas";

/**
 * POST /api/admin/auth/forgot-password
 *
 * Send a recovery code to the admin's email.
 */
export async function POST(request: Request) {
  const rateLimitResponse = await withRateLimit(request, RATE_LIMITS.PASSWORD_RECOVERY);
  if (rateLimitResponse) return rateLimitResponse;

  const [bodyErr, rawBody] = await to(request.json() as Promise<AdminForgotPasswordData>);

  if (bodyErr || !rawBody) {
    return Response.json(
      { error: true, message: "Invalid request body" },
      { status: 400 }
    );
  }

  const [parseErr, data] = await to(AdminForgotPasswordSchema.parseAsync(rawBody));

  if (parseErr || !data) {
    if (parseErr instanceof ZodError) {
      return Response.json(z.treeifyError(parseErr as ZodError<AdminForgotPasswordData>), { status: 400 });
    }
    return Response.json(
      { error: true, message: "Invalid data" },
      { status: 400 }
    );
  }

  // Always return success to prevent email enumeration
  const successResponse = Response.json(
    { success: true, message: "If an admin account with this email exists, a recovery code has been sent." },
    { status: 200 }
  );

  // Find admin
  const [adminErr, admin] = await to(
    prisma.adminUser.findUnique({
      where: { email: data.email },
      select: { id: true, emailVerified: true },
    })
  );

  if (adminErr || !admin || !admin.emailVerified) {
    return successResponse;
  }

  // Delete any existing recovery codes for this email
  await prisma.adminRecoveryCode.deleteMany({ where: { email: data.email } }).catch(() => {});

  // Create recovery code
  const code = customAlphabet("0123456789", 6)();
  const expiresAt = getExpirationDate(RECOVERY_CODE_EXPIRY_MS);

  const [codeErr] = await to(
    prisma.adminRecoveryCode.create({
      data: { email: data.email, code, expiresAt },
    })
  );

  if (codeErr) {
    logger.error("[admin-forgot-password] Error creating recovery code:", codeErr);
    return successResponse;
  }

  // Send email
  const [mailErr] = await to(
    sendEmail({
      to: data.email,
      subject: "Overcore Admin — Password Recovery",
      priority: "high",
      text: `Your admin password recovery PIN is ${code}. It will expire in 15 minutes.`,
      html: `<b>Your admin password recovery PIN is ${code}.</b><br>It will expire in 15 minutes.`,
    })
  );

  if (mailErr) {
    logger.error("[admin-forgot-password] Error sending recovery email:", mailErr);
  }

  return successResponse;
}
