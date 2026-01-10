import { logger } from "@/lib/logger";
import { withAuth } from "@/lib/auth-middleware";
import prisma from "@/lib/prisma";
import { to } from "@/lib/to";
import { parseBody } from "@/lib/validation";
import { UpdatePreviewSchema } from "@shared/schemas";

/**
 * PATCH /api/preview/update
 * Updates preview settings (only creator can update)
 */
export const PATCH = withAuth(async ({ request, auth }) => {
  const parsed = await parseBody(request, UpdatePreviewSchema);

  if (!parsed.success) {
    return Response.json(
      { error: true, message: "Invalid request data", details: parsed.error },
      { status: 400 }
    );
  }

  const { previewId, expiresAt, isPublic } = parsed.data;

  // Check if there's anything to update
  if (expiresAt === undefined && isPublic === undefined) {
    return Response.json(
      { error: true, message: "No fields to update" },
      { status: 400 }
    );
  }

  // Fetch the preview to check ownership
  const [previewErr, preview] = await to(
    prisma.pagePreview.findUnique({
      where: { id: previewId },
      select: { 
        id: true, 
        createdById: true,
      },
    })
  );

  if (previewErr) {
    logger.error("[preview/update] Error fetching preview:", previewErr);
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

  // Only creator can update
  if (preview.createdById !== auth.userId) {
    return Response.json(
      { error: true, message: "Access denied - only the creator can update this preview" },
      { status: 403 }
    );
  }

  // Build update data
  const updateData: { expiresAt?: Date | null; isPublic?: boolean } = {};
  
  if (expiresAt !== undefined) {
    updateData.expiresAt = expiresAt ? new Date(expiresAt) : null;
  }
  
  if (isPublic !== undefined) {
    updateData.isPublic = isPublic;
  }

  // Update the preview
  const [updateErr, updated] = await to(
    prisma.pagePreview.update({
      where: { id: previewId },
      data: updateData,
      select: {
        id: true,
        pageName: true,
        expiresAt: true,
        isPublic: true,
        viewCount: true,
      },
    })
  );

  if (updateErr || !updated) {
    logger.error("[preview/update] Error updating preview:", updateErr);
    return Response.json(
      { error: true, message: "Unable to update preview" },
      { status: 500 }
    );
  }

  return Response.json({
    id: updated.id,
    pageName: updated.pageName,
    expiresAt: updated.expiresAt?.toISOString() ?? null,
    isPublic: updated.isPublic,
    viewCount: updated.viewCount,
  });
});
