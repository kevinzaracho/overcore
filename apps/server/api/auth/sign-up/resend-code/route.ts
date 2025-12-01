import { customAlphabet } from "nanoid";
import { ZodError } from "zod";
import z from "zod";
import { DEFAULT_FROM_ADDRESS, emailTransporter } from "../../../../lib/email";
import prisma from "../../../../lib/prisma";
import { RATE_LIMITS, withRateLimit } from "../../../../lib/rate-limit";
import { to } from "../../../../lib/to";
import { ResendCodeSchema } from "@shared/schemas";
import type { ResendCodeData } from "@shared/schemas";
import { VERIFICATION_CODE_EXPIRY_MS, getExpirationDate } from "@shared/constants";

export async function POST(request: Request) {
  // Rate limiting: 3 resend attempts per 15 minutes per IP
  const rateLimitResponse = withRateLimit(request, RATE_LIMITS.PASSWORD_RECOVERY);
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
    console.error("[resend-code] Error fetching code:", codeErr);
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

  // Generate new code
  const newCode = customAlphabet("0123456789", 6)();
  const expiresAt = getExpirationDate(VERIFICATION_CODE_EXPIRY_MS);

  // Update the code
  const [updateErr, updatedCode] = await to(
    prisma.registeredCode.update({
      where: { email: resendCodeData.email },
      data: { code: newCode, expiresAt },
    })
  );

  if (updateErr || !updatedCode) {
    console.error("[resend-code] Error updating code:", updateErr);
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
      subject: "Mantine Studio - New Verification Code",
      text: `Hi! Your new PIN for Mantine Studio is ${newCode}. It will expire in 10 minutes.`,
      html: `<b>Hi! Your new PIN for Mantine Studio is ${newCode}. It will expire in 10 minutes.</b>`,
    })
  );

  if (mailErr) {
    console.error("[resend-code] Error sending email:", mailErr);
    return Response.json(
      { error: true, message: "Unable to send verification email" },
      { status: 500 }
    );
  }

  return Response.json(
    { success: true, message: "New verification code sent to your email" },
    { status: 200 }
  );
}
