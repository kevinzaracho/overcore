import { logger } from "@/lib/logger";
import { withAuth } from "@/lib/auth-middleware";
import prisma from "@/lib/prisma";
import { to } from "@/lib/to";
import { parseBody } from "@/lib/validation";
import { DeletePreviewSchema } from "@shared/schemas";

/**
 * DELETE /api/preview/delete
 * Deletes a preview (only creator can delete)
 */
export const DELETE = withAuth(async ({ request, auth }) => {
  const parsed = await parseBody(request, DeletePreviewSchema);

  if (!parsed.success) {
    return Response.json(
      { error: true, message: "Invalid request data", details: parsed.error },
      { status: 400 }
    );
  }

  const { previewId } = parsed.data;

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
    logger.error("[preview/delete] Error fetching preview:", previewErr);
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

  // Only creator can delete
  if (preview.createdById !== auth.userId) {
    return Response.json(
      { error: true, message: "Access denied - only the creator can delete this preview" },
      { status: 403 }
    );
  }

  // Delete the preview
  const [deleteErr] = await to(
    prisma.pagePreview.delete({
      where: { id: previewId },
    })
  );

  if (deleteErr) {
    logger.error("[preview/delete] Error deleting preview:", deleteErr);
    return Response.json(
      { error: true, message: "Unable to delete preview" },
      { status: 500 }
    );
  }

  return Response.json({ success: true, message: "Preview deleted" });
});
