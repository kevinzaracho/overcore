import { ZodError } from "zod";
import z from "zod";
import { getAuth } from "@/lib/auth";
import { hashPassword, verifyPassword } from "@/lib/password";
import prisma from "@/lib/prisma";
import { RATE_LIMITS, withRateLimit } from "@/lib/rate-limit";
import { success, unauthorized, badRequest } from "@/lib/response";
import { to } from "@/lib/to";
import { ChangePasswordSchema } from "@shared/schemas";
import type { ChangePasswordData } from "@shared/schemas";
import { invalidateOtherUserSessions } from "@/lib/sessionCache";

export async function POST(request: Request) {
  // Rate limiting: 5 password change attempts per minute
  const rateLimitResponse = await withRateLimit(request, RATE_LIMITS.AUTH_STRICT);
  if (rateLimitResponse) return rateLimitResponse;

  const auth = await getAuth(request);

  if (!auth.authenticated) {
    return unauthorized("Not authenticated");
  }

  const [payloadError, body] = await to<ChangePasswordData>(
    request.json() as Promise<ChangePasswordData>
  );

  if (payloadError || !body) {
    return badRequest("Invalid request payload");
  }

  const [validationError, parsedData] = await to(ChangePasswordSchema.parseAsync(body));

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
    select: { id: true, password: true },
  });

  if (!user) {
    return unauthorized("User not found");
  }

  // Verify current password
  const passwordValid = await verifyPassword(parsedData.currentPassword, user.password);

  if (!passwordValid) {
    return badRequest("Current password is incorrect");
  }

  // Hash new password
  const hashedPassword = await hashPassword(parsedData.newPassword);

  // Update password
  await prisma.user.update({
    where: { id: auth.userId },
    data: { password: hashedPassword },
  });

  // Optionally revoke other sessions
  if (parsedData.revokeOtherSessions) {
    await prisma.session.deleteMany({
      where: {
        userId: auth.userId,
        token: { not: auth.sessionToken }, // Keep current session
      },
    });

    // Invalidate other sessions in Redis
    await invalidateOtherUserSessions(auth.userId, auth.sessionToken);
  }

  return success({ message: "Password changed successfully" });
}
