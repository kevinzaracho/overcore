import { logger } from "@/lib/logger";
import { withAuth } from "@/lib/auth-middleware";
import { canEditProject } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { to } from "@/lib/to";
import { parseBody } from "@/lib/validation";
import { DeletePageSchema } from "@shared/schemas";

export const DELETE = withAuth(async ({ request, auth }) => {
  const parsed = await parseBody(request, DeletePageSchema);

  if (!parsed.success) {
    return Response.json(
      { error: true, message: "Invalid request data", details: parsed.error },
      { status: 400 }
    );
  }

  const { pageId } = parsed.data;

  // Get the page and its project
  const [pageErr, page] = await to(
    prisma.page.findUnique({
      where: { id: pageId },
      select: {
        id: true,
        projectId: true,
      },
    })
  );

  if (pageErr) {
    logger.error("[pages/delete] Error fetching page:", pageErr);
    return Response.json(
      { error: true, message: "Unable to delete page" },
      { status: 500 }
    );
  }

  if (!page) {
    return Response.json(
      { error: true, message: "Page not found" },
      { status: 404 }
    );
  }

  // Check if user can edit this project
  const [canEditErr, canEdit] = await to(
    canEditProject(auth.userId, page.projectId)
  );

  if (canEditErr) {
    logger.error("[pages/delete] Error checking permissions:", canEditErr);
    return Response.json(
      { error: true, message: "Unable to verify permissions" },
      { status: 500 }
    );
  }

  if (!canEdit) {
    return Response.json(
      { error: true, message: "Cannot delete this page" },
      { status: 403 }
    );
  }

  // Soft delete the page (extension converts delete to update with deletedAt)
  const [deleteErr] = await to(
    prisma.page.delete({
      where: { id: pageId },
    })
  );

  if (deleteErr) {
    logger.error("[pages/delete] Delete error:", deleteErr);
    return Response.json(
      { error: true, message: "Unable to delete page" },
      { status: 500 }
    );
  }

  // Update project timestamp
  const [updateErr] = await to(
    prisma.project.update({
      where: { id: page.projectId },
      data: { updatedAt: new Date() },
    })
  );

  if (updateErr) {
    logger.error("[pages/delete] Project update error:", updateErr);
    // Page was deleted, just log the error but don't fail the request
  }

  return Response.json({ deleted: true }, { status: 200 });
});
