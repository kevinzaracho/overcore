import { ZodError } from "zod";
import z from "zod";
import { getAuth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { success, unauthorized, badRequest, notFound } from "@/lib/response";
import { to } from "@/lib/to";
import { RevokeSessionSchema } from "@shared/schemas";
import type { RevokeSessionData } from "@shared/schemas";

export async function POST(request: Request) {
  const auth = await getAuth(request);

  if (!auth.authenticated) {
    return unauthorized();
  }

  const [payloadError, body] = await to<RevokeSessionData>(
    request.json() as Promise<RevokeSessionData>
  );

  if (payloadError || !body) {
    return badRequest("Invalid request payload");
  }

  const [validationError, parsedData] = await to(RevokeSessionSchema.parseAsync(body));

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

  // Find the session
  const session = await prisma.session.findUnique({
    where: { id: parsedData.sessionId },
    select: { id: true, userId: true, token: true },
  });

  if (!session) {
    return notFound("Session not found");
  }

  // Check that the session belongs to the current user
  if (session.userId !== auth.userId) {
    return unauthorized("You can only revoke your own sessions");
  }

  // Prevent revoking current session
  if (session.token === auth.sessionToken) {
    return badRequest("Cannot revoke current session. Use logout instead.");
  }

  // Delete the session
  await prisma.session.delete({
    where: { id: parsedData.sessionId },
  });

  return success({ message: "Session revoked successfully" });
}
