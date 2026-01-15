import { logger } from "@/lib/logger";
import { getAuth } from "@/lib/auth";
import { to } from "@/lib/to";
import { z } from "zod";
import prismaBase from "@/lib/prisma-base";
import type { Prisma } from "../../../prisma/generated/client.ts";

// Schema for error log request
const errorLogSchema = z.object({
  message: z.string().min(1).max(5000),
  stack: z.string().max(10000).optional(),
  source: z.enum(["client", "auth", "landing", "preview"]),
  level: z.enum(["error", "warn", "info"]).optional(),
  context: z.record(z.string(), z.unknown()).optional(),
  url: z.string().max(2000).optional(),
  fingerprint: z.string().max(100).optional(),
});

/**
 * POST /api/log/error
 *
 * Receives error logs from frontend applications.
 * Authentication is optional - anonymous errors are allowed.
 */
export async function POST(request: Request) {
  // Parse request body
  const [parseErr, body] = await to(request.json() as Promise<unknown>);
  if (parseErr) {
    return Response.json(
      { error: true, message: "Invalid JSON" },
      { status: 400 }
    );
  }

  // Validate against schema
  const result = errorLogSchema.safeParse(body);
  if (!result.success) {
    return Response.json(
      { error: true, message: "Invalid request", details: result.error.flatten() },
      { status: 400 }
    );
  }

  const data = result.data;
  const level = data.level ?? "error";

  // Get optional auth info
  const auth = await getAuth(request);

  // Extract user agent from request
  const userAgent = request.headers.get("user-agent");

  // Build create data with proper typing for exactOptionalPropertyTypes
  const createData: Prisma.ErrorLogCreateInput = {
    message: data.message,
    source: data.source,
    level,
    ...(data.stack && { stack: data.stack }),
    ...(data.context && { context: data.context as unknown as Prisma.InputJsonValue }),
    ...(data.url && { url: data.url }),
    ...(data.fingerprint && { fingerprint: data.fingerprint }),
    ...(auth.authenticated && { userId: auth.userId }),
    ...(auth.authenticated && { sessionId: auth.sessionToken }),
    ...(userAgent && { userAgent }),
  };

  // Create error log entry
  const [dbErr] = await to(
    prismaBase.errorLog.create({ data: createData })
  );

  if (dbErr) {
    // Log to server but don't fail the request - error logging shouldn't break the app
    logger.error("[log/error] Failed to save error log:", dbErr);
    // Still return success - the client doesn't need to know
    return Response.json({ received: true }, { status: 200 });
  }

  // Also log to server console for immediate visibility
  const prefix = `[${data.source}/${level}]`;
  if (level === "error") {
    logger.error(prefix, data.message, data.context ?? "");
  } else if (level === "warn") {
    logger.warn(prefix, data.message, data.context ?? "");
  } else {
    logger.info(prefix, data.message, data.context ?? "");
  }

  return Response.json({ received: true }, { status: 200 });
}
