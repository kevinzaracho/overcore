import { logger } from "@/lib/logger";
import { z, ZodError } from "zod";
import prisma from "@/lib/prisma";
import { RATE_LIMITS, withRateLimit } from "@/lib/rate-limit";
import { to } from "@/lib/to";
import { AdminConfirmEmailSchema } from "@shared/schemas";

import type { AdminConfirmEmailData } from "@shared/schemas";

/**
 * POST /api/admin/auth/setup/confirm
 *
 * Verify the admin email with the 6-digit PIN sent during setup.
 */
export async function POST(request: Request) {
  const rateLimitResponse = await withRateLimit(request, RATE_LIMITS.AUTH_STANDARD);
  if (rateLimitResponse) return rateLimitResponse;

  const [bodyErr, rawBody] = await to(request.json() as Promise<AdminConfirmEmailData>);

  if (bodyErr || !rawBody) {
    return Response.json(
      { error: true, message: "Invalid request body" },
      { status: 400 }
    );
  }

  const [parseErr, data] = await to(AdminConfirmEmailSchema.parseAsync(rawBody));

  if (parseErr || !data) {
    if (parseErr instanceof ZodError) {
      return Response.json(z.treeifyError(parseErr as ZodError<AdminConfirmEmailData>), { status: 400 });
    }
    return Response.json(
      { error: true, message: "Invalid confirmation data" },
      { status: 400 }
    );
  }

  // Find the registered code
  const [codeErr, registeredCode] = await to(
    prisma.adminRegisteredCode.findUnique({
      where: { email: data.email },
    })
  );

  if (codeErr) {
    logger.error("[admin-setup-confirm] Error fetching code:", codeErr);
    return Response.json(
      { error: true, message: "Unable to verify code" },
      { status: 500 }
    );
  }

  if (!registeredCode) {
    return Response.json(
      { error: true, message: "No pending verification found for this email" },
      { status: 404 }
    );
  }

  // Check expiry
  if (new Date() > registeredCode.expiresAt) {
    return Response.json(
      { error: true, code: "CODE_EXPIRED", message: "Verification code has expired. Request a new one." },
      { status: 400 }
    );
  }

  // Check code match
  if (registeredCode.code !== data.code) {
    return Response.json(
      { error: true, message: "Invalid verification code" },
      { status: 400 }
    );
  }

  // Mark admin as verified and delete the code
  const [txErr] = await to(
    prisma.$transaction([
      prisma.adminUser.update({
        where: { email: data.email },
        data: { emailVerified: true },
      }),
      prisma.adminRegisteredCode.delete({
        where: { email: data.email },
      }),
    ])
  );

  if (txErr) {
    logger.error("[admin-setup-confirm] Transaction error:", txErr);
    return Response.json(
      { error: true, message: "Unable to complete verification" },
      { status: 500 }
    );
  }

  return Response.json(
    { success: true, message: "Email verified successfully. You can now sign in." },
    { status: 200 }
  );
}
