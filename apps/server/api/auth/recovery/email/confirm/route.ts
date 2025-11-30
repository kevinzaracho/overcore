import z, { ZodError } from "zod";
import prisma from "../../../../../lib/prisma";
import { ConfirmRecoverySchema } from "@shared/schemas";
import type { ConfirmRecoveryData } from "@shared/schemas";

export async function POST(request: Request) {
  try {
    const recoveryBody = (await request.json()) as ConfirmRecoveryData;

    try {
      const { email, code, password } = await ConfirmRecoverySchema.parseAsync(recoveryBody);

      const recoveryCode = await prisma.recoveryCode.findFirst({
        where: {
          email: email,
          code: code,
        },
      });

      if (!recoveryCode) {
        return Response.json({ error: "Invalid code" });
      }

      if (recoveryCode.expiresAt < new Date()) {
        return Response.json({ error: "Code expired" });
      }

      try {
        await prisma.$transaction([
          prisma.user.update({
            where: {
              email: email,
            },
            data: {
              password: password,
            },
          }),
          prisma.recoveryCode.delete({
            where: {
              id: recoveryCode.id,
            },
          }),
        ]);
      } catch (error) {
        return Response.json({ error: error });
      }

      return Response.json({ success: true });
    } catch (error) {
      const zodError = error as ZodError;

      if (zodError instanceof ZodError) {
        return Response.json({ error: z.treeifyError(zodError) });
      }

      return Response.json({ error: error });
    }
  } catch (error) {
    return Response.json({ error: error });
  }
}
