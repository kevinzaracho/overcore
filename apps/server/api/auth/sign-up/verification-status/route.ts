import { logger } from "@/lib/logger";
import { ZodError } from "zod";
import z from "zod";
import prisma from "../../../../lib/prisma";
import { RATE_LIMITS, withRateLimit } from "../../../../lib/rate-limit";
import { to } from "../../../../lib/to";
import { ResendCodeSchema } from "@shared/schemas";
import type { ResendCodeData } from "@shared/schemas";
import { 
  VERIFICATION_RESEND_COOLDOWN_MS,
  VERIFICATION_MAX_RESEND_ATTEMPTS,
} from "@shared/constants";

/**
 * GET /auth/sign-up/verification-status?email=xxx
 * Returns the current verification status for an email
 */
export async function GET(request: Request) {
  // Rate limiting
  const rateLimitResponse = await withRateLimit(request, RATE_LIMITS.AUTH_STANDARD);
  if (rateLimitResponse) return rateLimitResponse;

  const { searchParams } = new URL(request.url);
  const email = searchParams.get("email");

  if (!email) {
    return Response.json(
      { error: true, message: "Email is required" },
      { status: 400 }
    );
  }

  const [validationError, parsedData] = await to(
    ResendCodeSchema.parseAsync({ email })
  );

  if (validationError || !parsedData) {
    if (validationError instanceof ZodError) {
      const errorParsed = z.treeifyError(validationError as ZodError<ResendCodeData>);
      return Response.json(
        {
          error: true,
          message: "Invalid email",
          details: errorParsed,
        },
        { status: 400 }
      );
    }
    return Response.json(
      { error: true, message: "Invalid email" },
      { status: 400 }
    );
  }

  // Check if there's a pending registration
  const [codeErr, existingCode] = await to(
    prisma.registeredCode.findUnique({
      where: { email: parsedData.email },
      select: {
        emailSentCount: true,
        lastEmailSentAt: true,
        emailFailed: true,
        resendBlocked: true,
        expiresAt: true,
      },
    })
  );

  if (codeErr) {
    logger.error("[verification-status] Error fetching code:", codeErr);
    return Response.json(
      { error: true, message: "Unable to process request" },
      { status: 500 }
    );
  }

  if (!existingCode) {
    return Response.json(
      { error: true, message: "No pending registration found for this email" },
      { status: 404 }
    );
  }

  // Calculate cooldown info
  const timeSinceLastEmail = Date.now() - existingCode.lastEmailSentAt.getTime();
  const remainingCooldown = Math.max(0, VERIFICATION_RESEND_COOLDOWN_MS - timeSinceLastEmail);
  const canResend = remainingCooldown === 0 && !existingCode.resendBlocked && existingCode.emailSentCount < VERIFICATION_MAX_RESEND_ATTEMPTS;
  const remainingAttempts = VERIFICATION_MAX_RESEND_ATTEMPTS - existingCode.emailSentCount;
  const codeExpired = new Date() > existingCode.expiresAt;

  return Response.json({
    success: true,
    emailSentCount: existingCode.emailSentCount,
    maxAttempts: VERIFICATION_MAX_RESEND_ATTEMPTS,
    remainingAttempts,
    emailFailed: existingCode.emailFailed,
    resendBlocked: existingCode.resendBlocked,
    canResend,
    cooldownMs: remainingCooldown,
    cooldownMinutes: Math.ceil(remainingCooldown / 60000),
    codeExpired,
  });
}
