import { ZodError } from "zod";
import z from "zod";
import { getAuth } from "@/lib/auth";
import { verifyPassword } from "@/lib/password";
import prisma from "@/lib/prisma";
import { RATE_LIMITS, withRateLimit } from "@/lib/rate-limit";
import { success, unauthorized, badRequest } from "@/lib/response";
import { to } from "@/lib/to";
import { ChangeUsernameSchema } from "@shared/schemas";
import type { ChangeUsernameData } from "@shared/schemas";

export async function POST(request: Request) {
  // Rate limiting: 5 username change attempts per minute
  const rateLimitResponse = await withRateLimit(request, RATE_LIMITS.AUTH_STRICT);
  if (rateLimitResponse) return rateLimitResponse;

  const auth = await getAuth(request);

  if (!auth.authenticated) {
    return unauthorized("Not authenticated");
  }

  const [payloadError, body] = await to<ChangeUsernameData>(
    request.json() as Promise<ChangeUsernameData>
  );

  if (payloadError || !body) {
    return badRequest("Invalid request payload");
  }

  const [validationError, parsedData] = await to(ChangeUsernameSchema.parseAsync(body));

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
    select: { id: true, password: true, username: true },
  });

  if (!user) {
    return unauthorized("User not found");
  }

  // Verify password
  const passwordValid = await verifyPassword(parsedData.password, user.password);

  if (!passwordValid) {
    return badRequest("Password is incorrect");
  }

  // Check if new username is the same as current
  if (user.username === parsedData.newUsername) {
    return badRequest("New username is the same as current username");
  }

  // Check if username is already taken
  const existingUser = await prisma.user.findUnique({
    where: { username: parsedData.newUsername },
    select: { id: true },
  });

  if (existingUser) {
    return badRequest("Username is already taken");
  }

  // Update username
  await prisma.user.update({
    where: { id: auth.userId },
    data: { username: parsedData.newUsername },
  });

  return success({ message: "Username changed successfully" });
}
