import { logger } from "@/lib/logger";
import z, { ZodError } from "zod";
import prisma from "../../../../../lib/prisma";
import { hashPassword } from "../../../../../lib/password";
import { RATE_LIMITS, withRateLimit } from "../../../../../lib/rate-limit";
import { to } from "../../../../../lib/to";
import { ConfirmRecoverySchema } from "@shared/schemas";
import type { ConfirmRecoveryData } from "@shared/schemas";

export async function POST(request: Request) {
  // Rate limiting: prevent brute force attacks on recovery codes
  const rateLimitResponse = await withRateLimit(request, RATE_LIMITS.AUTH_STRICT);
  if (rateLimitResponse) return rateLimitResponse;

  const [bodyErr, recoveryBody] = await to(request.json() as Promise<ConfirmRecoveryData>);

  if (bodyErr || !recoveryBody) {
    return Response.json(
      { error: true, message: "Invalid request body" },
      { status: 400 }
    );
  }

  const [parseErr, parsedData] = await to(ConfirmRecoverySchema.parseAsync(recoveryBody));

  if (parseErr || !parsedData) {
    if (parseErr instanceof ZodError) {
      return Response.json(
        {
          error: true,
          message: "Validation failed",
          details: z.treeifyError(parseErr as ZodError<ConfirmRecoveryData>),
        },
        { status: 400 }
      );
    }
    return Response.json(
      { error: true, message: "Invalid request data" },
      { status: 400 }
    );
  }

  // Determine if identifier is an email or username
  const isEmail = parsedData.identifier.includes("@");

  // Find user by email or username first
  const [findUserErr, user] = await to(
    prisma.user.findFirst({
      where: isEmail
        ? { email: parsedData.identifier }
        : { username: parsedData.identifier },
      select: { email: true },
    })
  );

  if (findUserErr) {
    logger.error("[recovery/confirm] Error finding user:", findUserErr);
    return Response.json(
      { error: true, message: "Unable to verify code" },
      { status: 500 }
    );
  }

  if (!user) {
    return Response.json(
      { error: true, message: "Invalid code" },
      { status: 400 }
    );
  }

  // Find recovery code using the user's email
  const [codeErr, recoveryCode] = await to(
    prisma.recoveryCode.findFirst({
      where: {
        email: user.email,
        code: parsedData.code,
      },
    })
  );

  if (codeErr) {
    logger.error("[recovery/confirm] Error fetching code:", codeErr);
    return Response.json(
      { error: true, message: "Unable to verify code" },
      { status: 500 }
    );
  }

  if (!recoveryCode) {
    return Response.json(
      { error: true, message: "Invalid code" },
      { status: 400 }
    );
  }

  if (new Date() > recoveryCode.expiresAt) {
    return Response.json(
      { error: true, message: "Code expired" },
      { status: 400 }
    );
  }

  // Hash the new password
  const hashedPassword = await hashPassword(parsedData.password);

  // Use transaction to update password and delete recovery code
  const [transactionErr] = await to(
    prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { email: user.email },
        data: { password: hashedPassword },
      });

      await tx.recoveryCode.delete({
        where: { id: recoveryCode.id },
      });
    })
  );

  if (transactionErr) {
    logger.error("[recovery/confirm] Transaction error:", transactionErr);
    return Response.json(
      { error: true, message: "Unable to update password" },
      { status: 500 }
    );
  }

  return Response.json(
    { success: true, message: "Password updated successfully" },
    { status: 200 }
  );
}
