import { customAlphabet } from "nanoid";
import { z, ZodError } from "zod";
import { DEFAULT_FROM_ADDRESS, emailTransporter } from "../../../lib/email";
import { hashPassword } from "../../../lib/password";
import prisma from "../../../lib/prisma";
import { RATE_LIMITS, withRateLimit } from "../../../lib/rate-limit";
import { error, serverError, success, validationError } from "../../../lib/response";
import { to } from "../../../lib/to";
import { SignUpSchema } from "@shared/schemas";
import type { SignUpData } from "@shared/schemas";
import { VERIFICATION_CODE_EXPIRY_MS, getExpirationDate } from "@shared/constants";

export async function POST(request: Request) {
  // Rate limiting: 3 sign-up attempts per hour per IP
  const rateLimitResponse = withRateLimit(request, RATE_LIMITS.SIGN_UP);
  if (rateLimitResponse) return rateLimitResponse;

  const [bodyErr, rawBody] = await to(request.json() as Promise<SignUpData>);

  if (bodyErr || !rawBody) {
    return Response.json({ error: bodyErr ?? "Invalid request body" }, { status: 400 });
  }

  const [parseErr, parsedSignUpData] = await to(SignUpSchema.parseAsync(rawBody));

  if (parseErr || !parsedSignUpData) {
    if (parseErr instanceof ZodError) {
      const errorParsed = z.treeifyError(parseErr as ZodError<SignUpData>);

      return Response.json(errorParsed, { status: 400 });
    }

    return Response.json({ error: parseErr ?? "Invalid sign up data" }, { status: 400 });
  }

  const [, isPendingRegistration] = await to(
    prisma.registeredCode.findFirst({
      where: {
        email: parsedSignUpData.email,
      },
    })
  );

  if (isPendingRegistration && isPendingRegistration?.expiresAt < new Date()) {
    const [alreadyRegisteredMailErr] = await to(
      emailTransporter.sendMail({
        from: DEFAULT_FROM_ADDRESS,
        to: `"${isPendingRegistration.email}" <${isPendingRegistration.email}>`,
        subject: "Welcome to Mantine Studio",
        text: `Hi! Your PIN for Mantine Studio is ${isPendingRegistration.code}. It will expire in 10 minutes.`,
        html: `<b>Hi! Your PIN for Mantine Studio is ${isPendingRegistration.code}. It will expire in 10 minutes.</b>`,
      })
    );

    if (alreadyRegisteredMailErr) {
      return Response.json({ error: String(alreadyRegisteredMailErr) }, { status: 500 });
    }
  }

  if (isPendingRegistration) {
    return error("There's already a pending registration for this email", 400);
  }

  // Hash the password before storing
  const hashedPassword = await hashPassword(parsedSignUpData.password);

  const [userCreatedErr, userCreated] = await to(
    prisma.user.create({
      data: {
        username: parsedSignUpData.username,
        email: parsedSignUpData.email,
        password: hashedPassword,
      },
      select: {
        email: true,
      },
    })
  );

  if (userCreatedErr || !userCreated) {
    return Response.json(
      { error: userCreatedErr ? userCreatedErr : "Failed to create user" },
      { status: 500 }
    );
  }

  const code = customAlphabet("0123456789", 6)();

  const expiresAt = getExpirationDate(VERIFICATION_CODE_EXPIRY_MS);

  const [registeredCodeErr, registeredCode] = await to(
    prisma.registeredCode.create({
      data: {
        email: userCreated.email,
        code: code,
        expiresAt: expiresAt,
      },
    })
  );

  if (registeredCodeErr || !registeredCode) {
    return Response.json(
      {
        error: registeredCodeErr
          ? String(registeredCodeErr)
          : "Failed to register verification code",
      },
      { status: 500 }
    );
  }

  const [mailErr] = await to(
    emailTransporter.sendMail({
      from: DEFAULT_FROM_ADDRESS,
      to: `"${registeredCode.email}" <${registeredCode.email}>`,
      subject: "Welcome to Mantine Studio",
      text: `Hi! Your PIN for Mantine Studio is ${registeredCode.code}. It will expire in 10 minutes.`,
      html: `<b>Hi! Your PIN for Mantine Studio is ${registeredCode.code}. It will expire in 10 minutes.</b>`,
    })
  );

  if (mailErr) {
    return Response.json({ error: String(mailErr) }, { status: 500 });
  }

  return Response.json({ success: true }, { status: 201 });
}
