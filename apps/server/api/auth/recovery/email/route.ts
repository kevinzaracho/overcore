import { customAlphabet } from "nanoid";
import { ZodError } from "zod";
import z from "zod";
import { DEFAULT_FROM_ADDRESS, emailTransporter } from "../../../../lib/email";
import prisma from "../../../../lib/prisma";
import { RATE_LIMITS, withRateLimit } from "../../../../lib/rate-limit";
import { to } from "../../../../lib/to";
import { RecoveryEmailSchema } from "@shared/schemas";
import type { RecoveryEmailData } from "@shared/schemas";
import { VERIFICATION_CODE_EXPIRY_MS, getExpirationDate } from "@shared/constants";

export async function POST(request: Request) {
  // Rate limiting: 3 recovery attempts per 15 minutes per IP
  const rateLimitResponse = withRateLimit(request, RATE_LIMITS.PASSWORD_RECOVERY);
  if (rateLimitResponse) return rateLimitResponse;

  const [bodyErr, recoveryData] = await to(request.json() as Promise<RecoveryEmailData>);

  if (bodyErr || !recoveryData) {
    return Response.json(
      { error: true, message: "Invalid request body" },
      { status: 400 }
    );
  }

  const [parseErr, parsedData] = await to(RecoveryEmailSchema.parseAsync(recoveryData));

  if (parseErr || !parsedData) {
    if (parseErr instanceof ZodError) {
      return Response.json(
        {
          error: true,
          message: "Validation failed",
          details: z.treeifyError(parseErr as ZodError<RecoveryEmailData>),
        },
        { status: 400 }
      );
    }
    return Response.json(
      { error: true, message: "Invalid request data" },
      { status: 400 }
    );
  }

  // Check if user exists
  console.log("[recovery/email] Looking for user with email:", parsedData.email);
  
  const [userErr, user] = await to(
    prisma.user.findUnique({
      where: { email: parsedData.email },
      select: { email: true },
    })
  );

  console.log("[recovery/email] User lookup result:", user ? "FOUND" : "NOT FOUND");

  if (userErr) {
    console.error("[recovery/email] Error fetching user:", userErr);
    return Response.json(
      { error: true, message: "Unable to process request" },
      { status: 500 }
    );
  }

  // Always return success to prevent email enumeration
  // But only send email if user exists
  if (!user) {
    return Response.json(
      { success: true, message: "If the email exists, a recovery code will be sent" },
      { status: 200 }
    );
  }

  const code = customAlphabet("0123456789", 6)();
  const expiresAt = getExpirationDate(VERIFICATION_CODE_EXPIRY_MS);

  // Delete any existing recovery codes and create new one
  const [transactionErr, recoveryCode] = await to(
    prisma.$transaction(async (tx) => {
      await tx.recoveryCode.deleteMany({
        where: { email: parsedData.email },
      });

      return tx.recoveryCode.create({
        data: {
          email: parsedData.email,
          code,
          expiresAt,
        },
        select: { email: true, code: true },
      });
    })
  );

  if (transactionErr || !recoveryCode) {
    console.error("[recovery/email] Transaction error:", transactionErr);
    return Response.json(
      { error: true, message: "Unable to process request" },
      { status: 500 }
    );
  }

  // Send recovery email
  console.log("[recovery/email] Attempting to send email to:", recoveryCode.email);
  console.log("[recovery/email] From address:", DEFAULT_FROM_ADDRESS);
  
  const [mailErr, mailResult] = await to(
    emailTransporter.sendMail({
      from: DEFAULT_FROM_ADDRESS,
      to: `"${recoveryCode.email}" <${recoveryCode.email}>`,
      subject: "Mantine Studio - Password Recovery",
      text: `Hi! Your recovery PIN for Mantine Studio is ${recoveryCode.code}. It will expire in 10 minutes.`,
      html: `<b>Hi! Your recovery PIN for Mantine Studio is ${recoveryCode.code}. It will expire in 10 minutes.</b>`,
    })
  );

  if (mailErr) {
    console.error("[recovery/email] Error sending email:", mailErr);
    console.error("[recovery/email] Error details:", JSON.stringify(mailErr, null, 2));
    return Response.json(
      { error: true, message: "Unable to send recovery email" },
      { status: 500 }
    );
  }

  console.log("[recovery/email] Email sent successfully:", mailResult);

  return Response.json(
    { success: true, message: "Recovery code sent to your email" },
    { status: 200 }
  );
}
