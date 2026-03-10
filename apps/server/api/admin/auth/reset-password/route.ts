import { logger } from "@/lib/logger";
import { z, ZodError } from "zod";
import { hashPassword } from "@/lib/password";
import prisma from "@/lib/prisma";
import { RATE_LIMITS, withRateLimit } from "@/lib/rate-limit";
import { to } from "@/lib/to";
import { AdminResetPasswordSchema } from "@shared/schemas";

import type { AdminResetPasswordData } from "@shared/schemas";

/**
 * POST /api/admin/auth/reset-password
 *
 * Reset admin password using recovery code.
 */
export async function POST(request: Request) {
  const rateLimitResponse = await withRateLimit(request, RATE_LIMITS.AUTH_STRICT);
  if (rateLimitResponse) return rateLimitResponse;

  const [bodyErr, rawBody] = await to(request.json() as Promise<AdminResetPasswordData>);

  if (bodyErr || !rawBody) {
    return Response.json(
      { error: true, message: "Invalid request body" },
      { status: 400 }
    );
  }

  const [parseErr, data] = await to(AdminResetPasswordSchema.parseAsync(rawBody));

  if (parseErr || !data) {
    if (parseErr instanceof ZodError) {
      return Response.json(z.treeifyError(parseErr as ZodError<AdminResetPasswordData>), { status: 400 });
    }
    return Response.json(
      { error: true, message: "Invalid data" },
      { status: 400 }
    );
  }

  // Find recovery code
  const [codeErr, recoveryCode] = await to(
    prisma.adminRecoveryCode.findFirst({
      where: { email: data.email, code: data.code },
    })
  );

  if (codeErr) {
    logger.error("[admin-reset-password] Error fetching recovery code:", codeErr);
    return Response.json(
      { error: true, message: "Unable to process reset" },
      { status: 500 }
    );
  }

  if (!recoveryCode) {
    return Response.json(
      { error: true, message: "Invalid or expired recovery code" },
      { status: 400 }
    );
  }

  if (new Date() > recoveryCode.expiresAt) {
    // Clean up expired code
    await prisma.adminRecoveryCode.delete({ where: { id: recoveryCode.id } }).catch(() => {});
    return Response.json(
      { error: true, message: "Recovery code has expired. Request a new one." },
      { status: 400 }
    );
  }

  // Hash new password and update
  const hashedPassword = await hashPassword(data.password);

  const [txErr] = await to(
    prisma.$transaction([
      prisma.adminUser.update({
        where: { email: data.email },
        data: { password: hashedPassword },
      }),
      prisma.adminRecoveryCode.deleteMany({
        where: { email: data.email },
      }),
      // Revoke all sessions for security
      prisma.adminSession.deleteMany({
        where: { adminUser: { email: data.email } },
      }),
    ])
  );

  if (txErr) {
    logger.error("[admin-reset-password] Transaction error:", txErr);
    return Response.json(
      { error: true, message: "Unable to reset password" },
      { status: 500 }
    );
  }

  return Response.json(
    { success: true, message: "Password reset successfully. You can now sign in." },
    { status: 200 }
  );
}
