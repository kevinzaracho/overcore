import { logger } from "@/lib/logger";
import { to } from "@/lib/to";
import { z } from "zod";
import prismaBase from "@/lib/prisma-base";
import type { Prisma } from "../../prisma/generated/client.ts";

// Valid rating values
const VALID_RATINGS = ["gold", "happy", "meh", "sad"] as const;

// Schema for experience review request
const reviewSchema = z.object({
  rating: z.enum(VALID_RATINGS),
  comment: z.string().max(1000).optional(),
  userId: z.string().optional(),
  sessionId: z.string().optional(),
});

/**
 * POST /api/review
 *
 * Receives experience reviews from users after logout.
 * Authentication is not required - user has just logged out.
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
  const result = reviewSchema.safeParse(body);
  if (!result.success) {
    return Response.json(
      { error: true, message: "Invalid request", details: result.error.flatten() },
      { status: 400 }
    );
  }

  const data = result.data;

  // Extract user agent from request
  const userAgent = request.headers.get("user-agent");

  // Build create data
  const createData: Prisma.ExperienceReviewCreateInput = {
    rating: data.rating,
    ...(data.comment && { comment: data.comment }),
    ...(data.userId && { userId: data.userId }),
    ...(data.sessionId && { sessionId: data.sessionId }),
    ...(userAgent && { userAgent }),
  };

  // Create review entry
  const [dbErr] = await to(
    prismaBase.experienceReview.create({ data: createData })
  );

  if (dbErr) {
    logger.error("[review] Failed to save experience review:", dbErr);
    return Response.json(
      { error: true, message: "Failed to save review" },
      { status: 500 }
    );
  }

  logger.info(`[review] Received experience review: ${data.rating}`);

  return Response.json({ success: true }, { status: 200 });
}
