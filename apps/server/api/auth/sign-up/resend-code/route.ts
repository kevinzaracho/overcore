import { logger } from "@/lib/logger";
import { customAlphabet } from "nanoid";
import { ZodError } from "zod";
import z from "zod";
import { DEFAULT_FROM_ADDRESS, emailTransporter } from "../../../../lib/email";
import prisma from "../../../../lib/prisma";
import { RATE_LIMITS, withRateLimit } from "../../../../lib/rate-limit";
import { to } from "../../../../lib/to";
import { ResendCodeSchema } from "@shared/schemas";
import type { ResendCodeData } from "@shared/schemas";
import { 
  VERIFICATION_CODE_EXPIRY_MS, 
  VERIFICATION_RESEND_COOLDOWN_MS,
  VERIFICATION_MAX_RESEND_ATTEMPTS,
  getExpirationDate 
} from "@shared/constants";

export async function POST(request: Request) {
  // Rate limiting: 3 resend attempts per 15 minutes per IP
  const rateLimitResponse = await withRateLimit(request, RATE_LIMITS.PASSWORD_RECOVERY);
  if (rateLimitResponse) return rateLimitResponse;

  const [bodyError, requestBody] = await to(request.json() as Promise<ResendCodeData>);

  if (bodyError || !requestBody) {
    return Response.json(
      { error: true, message: "Invalid request body" },
      { status: 400 }
    );
  }

  const [validationError, resendCodeData] = await to(ResendCodeSchema.parseAsync(requestBody));

  if (validationError || !resendCodeData) {
    if (validationError instanceof ZodError) {
      const errorParsed = z.treeifyError(validationError as ZodError<ResendCodeData>);
      return Response.json(
        {
          error: true,
          message: "Invalid request data",
          details: errorParsed,
        },
        { status: 400 }
      );
    }
    return Response.json(
      { error: true, message: "Invalid request data" },
      { status: 400 }
    );
  }

  // Check if there's a pending registration
  const [codeErr, existingCode] = await to(
    prisma.registeredCode.findUnique({
      where: { email: resendCodeData.email },
    })
  );

  if (codeErr) {
    logger.error("[resend-code] Error fetching code:", codeErr);
    return Response.json(
      { error: true, message: "Unable to process request" },
      { status: 500 }
    );
  }

  if (!existingCode) {
    return Response.json(
      { error: true, message: "No pending registration found for this email" },
      { status: 400 }
    );
  }

  // Check if resending is blocked (max attempts reached)
  if (existingCode.resendBlocked) {
    return Response.json(
      { 
        error: true, 
        code: "RESEND_BLOCKED",
        message: "Maximum verification email attempts reached. Please contact support or create a new account with a different email." 
      },
      { status: 403 }
    );
  }

  // Check if we've reached the maximum number of resends
  if (existingCode.emailSentCount >= VERIFICATION_MAX_RESEND_ATTEMPTS) {
    // Mark as blocked
    await prisma.registeredCode.update({
      where: { email: resendCodeData.email },
      data: { resendBlocked: true },
    });

    return Response.json(
      { 
        error: true, 
        code: "RESEND_BLOCKED",
        message: "Maximum verification email attempts reached. Please contact support or create a new account with a different email." 
      },
      { status: 403 }
    );
  }

  // Check cooldown - must wait at least 10 minutes between resends
  const timeSinceLastEmail = Date.now() - existingCode.lastEmailSentAt.getTime();
  const remainingCooldown = VERIFICATION_RESEND_COOLDOWN_MS - timeSinceLastEmail;

  if (remainingCooldown > 0) {
    const remainingMinutes = Math.ceil(remainingCooldown / 60000);
    return Response.json(
      { 
        error: true, 
        code: "COOLDOWN_ACTIVE",
        message: `Please wait ${remainingMinutes} minute${remainingMinutes > 1 ? 's' : ''} before requesting a new code.`,
        remainingMs: remainingCooldown,
        remainingMinutes,
      },
      { status: 429 }
    );
  }

  // Generate new code
  const newCode = customAlphabet("0123456789", 6)();
  const expiresAt = getExpirationDate(VERIFICATION_CODE_EXPIRY_MS);
  const newEmailSentCount = existingCode.emailSentCount + 1;

  // Update the code and tracking info
  const [updateErr, updatedCode] = await to(
    prisma.registeredCode.update({
      where: { email: resendCodeData.email },
      data: { 
        code: newCode, 
        expiresAt,
        emailSentCount: newEmailSentCount,
        lastEmailSentAt: new Date(),
        emailFailed: false,
      },
    })
  );

  if (updateErr || !updatedCode) {
    logger.error("[resend-code] Error updating code:", updateErr);
    return Response.json(
      { error: true, message: "Unable to generate new code" },
      { status: 500 }
    );
  }

  // Send email
  const [mailErr] = await to(
    emailTransporter.sendMail({
      from: DEFAULT_FROM_ADDRESS,
      to: `"${updatedCode.email}" <${updatedCode.email}>`,
      subject: "Overcore - New Verification Code",
      text: `Hi! Your new PIN for Overcore is ${newCode}. It will expire in 10 minutes.`,
      html: `<b>Hi! Your new PIN for Overcore is ${newCode}. It will expire in 10 minutes.</b>`,
    })
  );

  if (mailErr) {
    logger.error("[resend-code] Error sending email:", mailErr);
    
    // Mark email as failed
    await prisma.registeredCode.update({
      where: { email: resendCodeData.email },
      data: { emailFailed: true },
    });

    // Check if this was the last attempt
    if (newEmailSentCount >= VERIFICATION_MAX_RESEND_ATTEMPTS) {
      await prisma.registeredCode.update({
        where: { email: resendCodeData.email },
        data: { resendBlocked: true },
      });

      return Response.json(
        { 
          error: true, 
          code: "EMAIL_FAILED_MAX_ATTEMPTS",
          message: "Unable to send verification email. Maximum attempts reached. Please contact support or create a new account with a different email." 
        },
        { status: 500 }
      );
    }

    const remainingAttempts = VERIFICATION_MAX_RESEND_ATTEMPTS - newEmailSentCount;
    return Response.json(
      { 
        error: true, 
        code: "EMAIL_FAILED",
        message: `Unable to send verification email. You have ${remainingAttempts} attempt${remainingAttempts > 1 ? 's' : ''} remaining.`,
        remainingAttempts,
      },
      { status: 500 }
    );
  }

  const remainingAttempts = VERIFICATION_MAX_RESEND_ATTEMPTS - newEmailSentCount;
  return Response.json(
    { 
      success: true, 
      message: "New verification code sent to your email",
      remainingAttempts,
      emailSentCount: newEmailSentCount,
    },
    { status: 200 }
  );
}
