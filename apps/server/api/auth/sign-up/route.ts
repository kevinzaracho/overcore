import { logger } from "@/lib/logger";
import { customAlphabet } from "nanoid";
import { z, ZodError } from "zod";
import { DEFAULT_FROM_ADDRESS, emailTransporter } from "../../../lib/email";
import { hashPassword } from "../../../lib/password";
import prisma from "../../../lib/prisma";
import { RATE_LIMITS, withRateLimit } from "../../../lib/rate-limit";
import { to } from "../../../lib/to";
import { SignUpSchema } from "@shared/schemas";
import type { SignUpData } from "@shared/schemas";
import { VERIFICATION_CODE_EXPIRY_MS, getExpirationDate } from "@shared/constants";

export async function POST(request: Request) {
  // Rate limiting: 3 sign-up attempts per hour per IP
  const rateLimitResponse = await withRateLimit(request, RATE_LIMITS.SIGN_UP);
  if (rateLimitResponse) return rateLimitResponse;

  const [bodyErr, rawBody] = await to(request.json() as Promise<SignUpData>);

  if (bodyErr || !rawBody) {
    return Response.json(
      { error: true, message: "Invalid request body" },
      { status: 400 }
    );
  }

  const [parseErr, parsedSignUpData] = await to(SignUpSchema.parseAsync(rawBody));

  if (parseErr || !parsedSignUpData) {
    if (parseErr instanceof ZodError) {
      const errorParsed = z.treeifyError(parseErr as ZodError<SignUpData>);
      return Response.json(errorParsed, { status: 400 });
    }
    return Response.json(
      { error: true, message: "Invalid sign up data" },
      { status: 400 }
    );
  }

  // Check if email is already registered (verified user exists)
  const [existingUserErr, existingUser] = await to(
    prisma.user.findUnique({
      where: { email: parsedSignUpData.email },
      select: { id: true },
    })
  );

  if (existingUserErr) {
    logger.error("[sign-up] Error checking existing user:", existingUserErr);
    return Response.json(
      { error: true, message: "Unable to process registration" },
      { status: 500 }
    );
  }

  // Check for pending registration
  const [pendingErr, pendingRegistration] = await to(
    prisma.registeredCode.findUnique({
      where: { email: parsedSignUpData.email },
    })
  );

  if (pendingErr) {
    logger.error("[sign-up] Error checking pending registration:", pendingErr);
    return Response.json(
      { error: true, message: "Unable to process registration" },
      { status: 500 }
    );
  }

  // If user exists and has pending verification
  if (existingUser && pendingRegistration) {
    const isExpired = new Date() > pendingRegistration.expiresAt;

    if (isExpired) {
      // Code expired - generate new code and resend
      const newCode = customAlphabet("0123456789", 6)();
      const newExpiresAt = getExpirationDate(VERIFICATION_CODE_EXPIRY_MS);

      const [updateErr] = await to(
        prisma.registeredCode.update({
          where: { email: parsedSignUpData.email },
          data: { code: newCode, expiresAt: newExpiresAt },
        })
      );

      if (updateErr) {
        logger.error("[sign-up] Error updating expired code:", updateErr);
        return Response.json(
          { error: true, message: "Unable to process registration" },
          { status: 500 }
        );
      }

      const [mailErr] = await to(
        emailTransporter.sendMail({
          from: DEFAULT_FROM_ADDRESS,
          to: `"${parsedSignUpData.email}" <${parsedSignUpData.email}>`,
          subject: "Welcome to Overcore",
          text: `Hi! Your PIN for Overcore is ${newCode}. It will expire in 10 minutes.`,
          html: `<b>Hi! Your PIN for Overcore is ${newCode}. It will expire in 10 minutes.</b>`,
        })
      );

      if (mailErr) {
        logger.error("[sign-up] Error sending email for expired code:", mailErr);
        return Response.json(
          { error: true, message: "Unable to send verification email" },
          { status: 500 }
        );
      }

      // Return success so frontend navigates to confirmation page
      return Response.json(
        { success: true, message: "New verification code sent" },
        { status: 201 }
      );
    }

    // Code not expired - tell user to check email
    return Response.json(
      {
        error: "There's already a pending registration for this email",
        message: "Please check your email for the verification code",
      },
      { status: 400 }
    );
  }

  // If user exists but no pending registration, they're already verified
  if (existingUser && !pendingRegistration) {
    return Response.json(
      {
        error: true,
        properties: {
          email: {
            errors: ["This email is already registered"],
          },
        },
      },
      { status: 400 }
    );
  }

  // Check if username is taken
  const [usernameErr, existingUsername] = await to(
    prisma.user.findUnique({
      where: { username: parsedSignUpData.username },
      select: { id: true },
    })
  );

  if (usernameErr) {
    logger.error("[sign-up] Error checking username:", usernameErr);
    return Response.json(
      { error: true, message: "Unable to process registration" },
      { status: 500 }
    );
  }

  if (existingUsername) {
    return Response.json(
      {
        error: true,
        properties: {
          username: {
            errors: ["This username is already taken"],
          },
        },
      },
      { status: 400 }
    );
  }

  // Hash the password before storing
  const hashedPassword = await hashPassword(parsedSignUpData.password);

  // Generate verification code
  const code = customAlphabet("0123456789", 6)();
  const expiresAt = getExpirationDate(VERIFICATION_CODE_EXPIRY_MS);

  // Use transaction to create user and verification code atomically
  const [transactionErr, result] = await to(
    prisma.$transaction(async (tx) => {
      const newUser = await tx.user.create({
        data: {
          username: parsedSignUpData.username,
          email: parsedSignUpData.email,
          password: hashedPassword,
        },
        select: { email: true },
      });

      const registeredCode = await tx.registeredCode.create({
        data: {
          email: newUser.email,
          code: code,
          expiresAt: expiresAt,
        },
      });

      return { user: newUser, registeredCode };
    })
  );

  if (transactionErr || !result) {
    logger.error("[sign-up] Transaction error:", transactionErr);

    // Check for unique constraint violations
    const errorStr = String(transactionErr);
    if (errorStr.includes("Unique constraint") || errorStr.includes("P2002")) {
      if (errorStr.includes("email")) {
        return Response.json(
          {
            error: true,
            properties: {
              email: {
                errors: ["This email is already registered"],
              },
            },
          },
          { status: 400 }
        );
      }
      if (errorStr.includes("username")) {
        return Response.json(
          {
            error: true,
            properties: {
              username: {
                errors: ["This username is already taken"],
              },
            },
          },
          { status: 400 }
        );
      }
    }

    return Response.json(
      { error: true, message: "Unable to create account" },
      { status: 500 }
    );
  }

  // Send verification email (outside transaction - if this fails, user can request resend)
  const [mailErr] = await to(
    emailTransporter.sendMail({
      from: DEFAULT_FROM_ADDRESS,
      to: `"${result.registeredCode.email}" <${result.registeredCode.email}>`,
      subject: "Welcome to Overcore",
      text: `Hi! Your PIN for Overcore is ${result.registeredCode.code}. It will expire in 10 minutes.`,
      html: `<b>Hi! Your PIN for Overcore is ${result.registeredCode.code}. It will expire in 10 minutes.</b>`,
    })
  );

  if (mailErr) {
    logger.error("[sign-up] Error sending verification email:", mailErr);
    
    // Mark email as failed so the user knows they need to resend
    await prisma.registeredCode.update({
      where: { email: result.registeredCode.email },
      data: { emailFailed: true },
    });

    // Return success but indicate email failed - user has 2 more attempts to resend
    return Response.json(
      {
        success: true,
        emailFailed: true,
        message: "Account created but verification email failed to send. Please request a new code.",
        remainingAttempts: 2, // Initial attempt failed, 2 resends remaining
      },
      { status: 201 }
    );
  }

  return Response.json(
    { success: true, message: "Verification code sent to your email" },
    { status: 201 }
  );
}
