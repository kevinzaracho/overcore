import { logger } from "@/lib/logger";
import { ZodError } from "zod";
import z from "zod";
import { getAuth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { to } from "@/lib/to";
import { RevokeSessionSchema } from "@shared/schemas";
import type { RevokeSessionData } from "@shared/schemas";
import { invalidateSession } from "@/lib/sessionCache";

export async function POST(request: Request) {
  const auth = await getAuth(request);

  if (!auth.authenticated) {
    return Response.json(
      { error: true, message: "Not authenticated" },
      { status: 401 }
    );
  }

  const [payloadErr, body] = await to(request.json() as Promise<RevokeSessionData>);

  if (payloadErr || !body) {
    return Response.json(
      { error: true, message: "Invalid request payload" },
      { status: 400 }
    );
  }

  const [validationErr, parsedData] = await to(RevokeSessionSchema.parseAsync(body));

  if (validationErr || !parsedData) {
    if (validationErr instanceof ZodError) {
      return Response.json(
        {
          error: true,
          message: "Validation failed",
          details: z.treeifyError(validationErr),
        },
        { status: 400 }
      );
    }
    return Response.json(
      { error: true, message: "Unable to validate request" },
      { status: 400 }
    );
  }

  // Find the session
  const [sessionErr, session] = await to(
    prisma.session.findUnique({
      where: { id: parsedData.sessionId },
      select: { id: true, userId: true, token: true },
    })
  );

  if (sessionErr) {
    logger.error("[revoke] Error fetching session:", sessionErr);
    return Response.json(
      { error: true, message: "Unable to find session" },
      { status: 500 }
    );
  }

  if (!session) {
    return Response.json(
      { error: true, message: "Session not found" },
      { status: 404 }
    );
  }

  // Check that the session belongs to the current user
  if (session.userId !== auth.userId) {
    return Response.json(
      { error: true, message: "You can only revoke your own sessions" },
      { status: 401 }
    );
  }

  // Prevent revoking current session
  if (session.token === auth.sessionToken) {
    return Response.json(
      { error: true, message: "Cannot revoke current session. Use logout instead." },
      { status: 400 }
    );
  }

  // Delete the session
  const [deleteErr] = await to(
    prisma.session.delete({
      where: { id: parsedData.sessionId },
    })
  );

  if (deleteErr) {
    logger.error("[revoke] Error deleting session:", deleteErr);
    return Response.json(
      { error: true, message: "Unable to revoke session" },
      { status: 500 }
    );
  }

  // Invalidate session in Redis cache
  await invalidateSession(session.token, session.userId);

  return Response.json(
    { success: true, message: "Session revoked successfully" },
    { status: 200 }
  );
}
