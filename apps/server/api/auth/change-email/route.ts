import { ZodError } from "zod";
import z from "zod";
import { customAlphabet } from "nanoid";
import { getAuth } from "@/lib/auth";
import { verifyPassword } from "@/lib/password";
import prisma from "@/lib/prisma";
import { RATE_LIMITS, withRateLimit } from "@/lib/rate-limit";
import { success, unauthorized, badRequest } from "@/lib/response";
import { to } from "@/lib/to";
import { emailTransporter, DEFAULT_FROM_ADDRESS } from "@/lib/email";
import { ChangeEmailRequestSchema, ChangeEmailConfirmSchema } from "@shared/schemas";
import type { ChangeEmailRequestData, ChangeEmailConfirmData } from "@shared/schemas";

// Generate 6-digit code
const generateCode = customAlphabet("0123456789", 6);

export async function POST(request: Request) {
  // Rate limiting
  const rateLimitResponse = await withRateLimit(request, RATE_LIMITS.AUTH_STRICT);
  if (rateLimitResponse) return rateLimitResponse;

  const auth = await getAuth(request);

  if (!auth.authenticated) {
    return unauthorized("Not authenticated");
  }

  const [payloadError, body] = await to<ChangeEmailRequestData>(
    request.json() as Promise<ChangeEmailRequestData>
  );

  if (payloadError || !body) {
    return badRequest("Invalid request payload");
  }

  const [validationError, parsedData] = await to(ChangeEmailRequestSchema.parseAsync(body));

  if (validationError || !parsedData) {
    if (validationError instanceof ZodError) {
      const errorParsed = z.treeifyError(validationError);
      return new Response(
        JSON.stringify({
          error: true,
          message: "Validation failed",
          details: errorParsed,
        }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }
    return badRequest("Unable to validate request");
  }

  // Get current user with password
  const user = await prisma.user.findUnique({
    where: { id: auth.userId },
    select: { id: true, password: true, email: true },
  });

  if (!user) {
    return unauthorized("User not found");
  }

  // Verify password
  const passwordValid = await verifyPassword(parsedData.password, user.password);

  if (!passwordValid) {
    return badRequest("Password is incorrect");
  }

  // Check if new email is the same as current
  if (user.email === parsedData.newEmail) {
    return badRequest("New email is the same as current email");
  }

  // Check if email is already taken
  const existingUser = await prisma.user.findUnique({
    where: { email: parsedData.newEmail },
    select: { id: true },
  });

  if (existingUser) {
    return badRequest("Email is already in use");
  }

  // Generate verification code
  const code = generateCode();
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes

  // Delete any existing pending change and create new one
  const [transactionErr] = await to(
    prisma.$transaction(async (tx) => {
      await tx.pendingEmailChange.deleteMany({
        where: { userId: auth.userId },
      });

      return tx.pendingEmailChange.create({
        data: {
          userId: auth.userId,
          newEmail: parsedData.newEmail,
          code,
          expiresAt,
        },
      });
    })
  );

  if (transactionErr) {
    return badRequest("Unable to process request");
  }

  // Send verification email
  await emailTransporter.sendMail({
    from: DEFAULT_FROM_ADDRESS,
    to: parsedData.newEmail,
    subject: "Verify your new email - Overcore",
    text: `Your verification code is: ${code}\n\nThis code will expire in 15 minutes.`,
    html: `
      <h2>Verify your new email</h2>
      <p>Your verification code is:</p>
      <h1 style="font-size: 32px; letter-spacing: 8px; font-family: monospace;">${code}</h1>
      <p>This code will expire in 15 minutes.</p>
    `,
  });

  return success({ message: "Verification code sent to new email" });
}

// PATCH - Confirm email change with code
export async function PATCH(request: Request) {
  const rateLimitResponse = await withRateLimit(request, RATE_LIMITS.AUTH_STRICT);
  if (rateLimitResponse) return rateLimitResponse;

  const auth = await getAuth(request);

  if (!auth.authenticated) {
    return unauthorized("Not authenticated");
  }

  const [payloadError, body] = await to<ChangeEmailConfirmData>(
    request.json() as Promise<ChangeEmailConfirmData>
  );

  if (payloadError || !body) {
    return badRequest("Invalid request payload");
  }

  const [validationError, parsedData] = await to(ChangeEmailConfirmSchema.parseAsync(body));

  if (validationError || !parsedData) {
    if (validationError instanceof ZodError) {
      const errorParsed = z.treeifyError(validationError);
      return new Response(
        JSON.stringify({
          error: true,
          message: "Validation failed",
          details: errorParsed,
        }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }
    return badRequest("Unable to validate request");
  }

  // Get pending email change from database
  const pending = await prisma.pendingEmailChange.findUnique({
    where: { userId: auth.userId },
  });

  if (!pending) {
    return badRequest("No pending email change found");
  }

  // Check if expired
  if (new Date() > pending.expiresAt) {
    await prisma.pendingEmailChange.delete({
      where: { userId: auth.userId },
    });
    return badRequest("Verification code has expired");
  }

  // Verify code
  if (pending.code !== parsedData.code) {
    return badRequest("Invalid verification code");
  }

  // Update email and clean up pending change in transaction
  const [updateErr] = await to(
    prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: auth.userId },
        data: { email: pending.newEmail },
      });

      await tx.pendingEmailChange.delete({
        where: { userId: auth.userId },
      });
    })
  );

  if (updateErr) {
    return badRequest("Unable to update email");
  }

  return success({ message: "Email changed successfully" });
}
