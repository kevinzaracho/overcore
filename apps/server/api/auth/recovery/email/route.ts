import { customAlphabet } from "nanoid";
import { ZodError } from "zod";
import z from "zod";
import { DEFAULT_FROM_ADDRESS, emailTransporter } from "../../../../lib/email";
import prisma from "../../../../lib/prisma";
import { RATE_LIMITS, withRateLimit } from "../../../../lib/rate-limit";
import { RecoveryEmailSchema } from "@shared/schemas";
import type { RecoveryEmailData } from "@shared/schemas";
import { VERIFICATION_CODE_EXPIRY_MS, getExpirationDate } from "@shared/constants";

export async function POST(request: Request) {
  // Rate limiting: 3 recovery attempts per 15 minutes per IP
  const rateLimitResponse = withRateLimit(request, RATE_LIMITS.PASSWORD_RECOVERY);
  if (rateLimitResponse) return rateLimitResponse;

  try {
    const recoveryData = (await request.json()) as RecoveryEmailData;

    try {
      const { email } = await RecoveryEmailSchema.parseAsync(recoveryData);

      try {
        const user = await prisma.user.findUnique({
          where: {
            email: email,
          },
          select: {
            email: true,
          },
        });

        if (!user) {
          return Response.json({ error: "User not found" });
        }

        const code = customAlphabet("0123456789", 6)();

        const expiresAt = getExpirationDate(VERIFICATION_CODE_EXPIRY_MS);

        try {
          await prisma.recoveryCode.deleteMany({
            where: {
              email: email,
            },
          });

          const recoveryCode = await prisma.recoveryCode.create({
            data: {
              email: email,
              code: code,
              expiresAt: expiresAt,
            },
            select: {
              email: true,
              code: true,
            },
          });

          try {
            await emailTransporter.sendMail({
              from: DEFAULT_FROM_ADDRESS,
              to: `"${recoveryCode.email}" <${recoveryCode.email}>`,
              subject: "Mantine Studio password recovery",
              text: `Hi! Your recovery PIN for Mantine Studio is ${recoveryCode.code}. It will expire in 10 minutes.`,
              html: `<b>Hi! Your recovery PIN for Mantine Studio is ${recoveryCode.code}. It will expire in 10 minutes.</b>`,
            });

            return Response.json({ success: true });
          } catch (error) {
            return Response.json({ error: error });
          }
        } catch (error) {
          return Response.json({ error: error });
        }
      } catch (error) {
        return Response.json({ error: error });
      }
    } catch (error) {
      const typedError = error as ZodError;

      const errorParsed = z.treeifyError(typedError);

      return Response.json(errorParsed);
    }
  } catch (error) {
    return Response.json({ error: String(error) });
  }
}
