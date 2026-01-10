import { logger } from "@/lib/logger";
import prisma from "@/lib/prisma";
import { to } from "@/lib/to";
import { GetPreviewSchema } from "@shared/schemas";

/**
 * GET /api/preview/get?previewId=xxx
 * Fetches a preview by ID (public endpoint - no auth required for public previews)
 */
export const GET = async (request: Request) => {
  const { searchParams } = new URL(request.url);
  const parseResult = GetPreviewSchema.safeParse({
    previewId: searchParams.get("previewId"),
  });

  if (!parseResult.success) {
    return Response.json(
      { error: true, message: "Invalid request data", details: parseResult.error },
      { status: 400 }
    );
  }

  const { previewId } = parseResult.data;

  const [previewErr, preview] = await to(
    prisma.pagePreview.findUnique({
      where: { id: previewId },
      select: {
        id: true,
        nodesJson: true,
        settings: true,
        themeJson: true,
        pageName: true,
        sourcePageId: true,
        sourceProjectId: true,
        createdById: true,
        createdAt: true,
        expiresAt: true,
        isPublic: true,
        viewCount: true,
      },
    })
  );

  if (previewErr) {
    logger.error("[preview/get] Error fetching preview:", previewErr);
    return Response.json(
      { error: true, message: "Unable to fetch preview" },
      { status: 500 }
    );
  }

  if (!preview) {
    return Response.json(
      { error: true, message: "Preview not found" },
      { status: 404 }
    );
  }

  // Check if preview is public
  if (!preview.isPublic) {
    // SECURITY NOTE: Private previews require authentication to access.
    // The isPublic flag is set by the user when creating the preview.
    // This is intentional behavior - private previews are only accessible
    // by the owner through the authenticated dashboard.
    return Response.json(
      { error: true, message: "This preview is private" },
      { status: 403 }
    );
  }

  // Check if preview has expired
  if (preview.expiresAt && new Date(preview.expiresAt) < new Date()) {
    return Response.json(
      { error: true, message: "This preview has expired" },
      { status: 410 } // Gone
    );
  }

  // Increment view count (fire and forget)
  prisma.pagePreview.update({
    where: { id: previewId },
    data: { viewCount: { increment: 1 } },
  }).catch((err) => {
    logger.error("[preview/get] Error incrementing view count:", err);
  });

  return Response.json({
    id: preview.id,
    nodesJson: preview.nodesJson,
    settings: preview.settings,
    themeJson: preview.themeJson,
    pageName: preview.pageName,
    sourcePageId: preview.sourcePageId,
    sourceProjectId: preview.sourceProjectId,
    createdById: preview.createdById,
    createdAt: preview.createdAt.toISOString(),
    expiresAt: preview.expiresAt?.toISOString() ?? null,
    isPublic: preview.isPublic,
    viewCount: preview.viewCount,
  });
};
