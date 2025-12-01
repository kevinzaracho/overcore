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
      { error: true, message: bodyError?.message ?? "Invalid request body" },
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
          message: validationError.message ?? "Invalid resend code data",
          details: errorParsed,
        },
        { status: 400 }
      );
    }

    return Response.json(
      {
        error: true,
        message: validationError ?? "Invalid resend code data",
      },
      { status: 400 }
    );
  }

  const [registeredCodeError, registeredCode] = await to(
    prisma.registeredCode.findFirst({
      where: {
        email: resendCodeData.email,
      },
    })
  );

  if (registeredCodeError) {
    return Response.json(
      {
        error: true,
        message: registeredCodeError.message ?? "Error sending registered code",
      },
      { status: 500 }
    );
  }

  if (!registeredCode) {
    return Response.json(
      { error: true, message: "No pending registration found" },
      { status: 400 }
    );
  }

  if (new Date() < registeredCode.expiresAt) {
    return Response.json({ error: true, message: "Code is not pending" }, { status: 400 });
  }

  const verificationCode = customAlphabet("0123456789", 6)();

  const expiresAt = getExpirationDate(VERIFICATION_CODE_EXPIRY_MS);

  const [updateError, updatedRegisteredCode] = await to(
    prisma.registeredCode.update({
      where: {
        email: resendCodeData.email,
      },
      data: {
        code: verificationCode,
        expiresAt: expiresAt,
      },
    })
  );

  if (updateError || !updatedRegisteredCode) {
    return Response.json(
      {
        error: updateError ? String(updateError) : "Failed to register verification code",
      },
      { status: 500 }
    );
  }

  const [mailError] = await to(
    emailTransporter.sendMail({
      from: DEFAULT_FROM_ADDRESS,
      to: `"${updatedRegisteredCode.email}" <${updatedRegisteredCode.email}>`,
      subject: "Welcome to Mantine Studio",
      text: `Hi! Your PIN for Mantine Studio is ${updatedRegisteredCode.code}. It will expire in 10 minutes.`,
      html: `<b>Hi! Your PIN for Mantine Studio is ${updatedRegisteredCode.code}. It will expire in 10 minutes.</b>`,
    })
  );

  if (mailError) {
    return Response.json({ error: String(mailError) }, { status: 500 });
  }

  return Response.json(
    { success: true, message: "Verification code resent successfully" },
    { status: 200 }
  );
}
