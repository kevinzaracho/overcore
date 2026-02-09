import { ZodError } from "zod";
import z from "zod";
import { getAuth } from "@/lib/auth";
import { verifyPassword } from "@/lib/password";
import prisma from "@/lib/prisma";
import { RATE_LIMITS, withRateLimit } from "@/lib/rate-limit";
import { success, unauthorized, badRequest } from "@/lib/response";
import { to } from "@/lib/to";
import { DeleteAccountSchema } from "@shared/schemas";
import type { DeleteAccountData } from "@shared/schemas";
import { invalidateAllUserSessions, invalidateUserCache } from "@/lib/sessionCache";

export async function POST(request: Request) {
  // Rate limiting: very strict for account deletion
  const rateLimitResponse = await withRateLimit(request, RATE_LIMITS.AUTH_STRICT);
  if (rateLimitResponse) return rateLimitResponse;

  const auth = await getAuth(request);

  if (!auth.authenticated) {
    return unauthorized("Not authenticated");
  }

  const [payloadError, body] = await to<DeleteAccountData>(
    request.json() as Promise<DeleteAccountData>
  );

  if (payloadError || !body) {
    return badRequest("Invalid request payload");
  }

  const [validationError, parsedData] = await to(DeleteAccountSchema.parseAsync(body));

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

  // Verify password
  const passwordValid = await verifyPassword(parsedData.password, user.password);

  if (!passwordValid) {
    return badRequest("Password is incorrect");
  }

  // Soft delete: set deletedAt timestamp
  await prisma.user.update({
    where: { id: auth.userId },
    data: { deletedAt: new Date() },
  });

  // Revoke all sessions
  await prisma.session.deleteMany({
    where: { userId: auth.userId },
  });

  // Invalidate all sessions and user cache in Redis
  await invalidateAllUserSessions(auth.userId);
  await invalidateUserCache(auth.userId);

  return success({ message: "Account deleted successfully" });
}
