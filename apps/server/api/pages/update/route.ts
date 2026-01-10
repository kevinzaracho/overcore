import { logger } from "@/lib/logger";
import { withAuth } from "@/lib/auth-middleware";
import { canEditProject } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { to } from "@/lib/to";
import { parseBody } from "@/lib/validation";
import { UpdatePageSchema } from "@shared/schemas";

export const PUT = withAuth(async ({ request, auth }) => {
  const parsed = await parseBody(request, UpdatePageSchema);

  if (!parsed.success) {
    return Response.json(
      { error: true, message: "Invalid request data", details: parsed.error },
      { status: 400 }
    );
  }

  const { pageId, name, nodesJson, settings } = parsed.data;

  // Get the page and its project (including current state for history)
  const [pageErr, page] = await to(
    prisma.page.findUnique({
      where: { id: pageId },
      select: {
        id: true,
        projectId: true,
        nodesJson: true,
        settings: true,
      },
    })
  );

  if (pageErr) {
    logger.error("[pages/update] Error fetching page:", pageErr);
    return Response.json({ error: true, message: "Unable to update page" }, { status: 500 });
  }

  if (!page) {
    return Response.json({ error: true, message: "Page not found" }, { status: 404 });
  }

  // Check if user can edit this project
  const [canEditErr, canEdit] = await to(canEditProject(auth.userId, page.projectId));

  if (canEditErr) {
    logger.error("[pages/update] Error checking permissions:", canEditErr);
    return Response.json({ error: true, message: "Unable to verify permissions" }, { status: 500 });
  }

  if (!canEdit) {
    return Response.json({ error: true, message: "Cannot edit this page" }, { status: 403 });
  }

  // Build update data - use Prisma.JsonValue for nodesJson
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const updateData: Record<string, any> = {
    updatedAt: new Date(),
  };

  if (name !== undefined) {
    updateData.name = name;
  }

  if (nodesJson !== undefined) {
    updateData.nodesJson = nodesJson;
  }

  if (settings !== undefined) {
    updateData.settings = settings;
  }

  // Determine if this is a content change (nodesJson or settings changed)
  const isContentChange = nodesJson !== undefined || settings !== undefined;

  // Update page and project timestamp in a transaction
  // Also create history entry if content changed
  const [txErr, updatedPage] = await to(
    prisma.$transaction(
      async (tx) => {
        // Create history entry if content changed (save state BEFORE the update)
        if (isContentChange) {
          await tx.pageHistory.create({
            data: {
              pageId,
              userId: auth.userId,
              nodesJson: page.nodesJson ?? {},
              settings: page.settings ?? {},
              changeType: "update",
              description: null,
            },
          });
        }

        const updated = await tx.page.update({
          where: { id: pageId },
          data: updateData,
          select: {
            id: true,
            name: true,
            updatedAt: true,
          },
        });

        await tx.project.update({
          where: { id: page.projectId },
          data: { updatedAt: new Date() },
        });

        return updated;
      },
      { timeout: 15000 }
    )
  );

  if (txErr || !updatedPage) {
    logger.error("[pages/update] Transaction error:", txErr);
    return Response.json({ error: true, message: "Unable to update page" }, { status: 500 });
  }

  return Response.json(
    {
      id: updatedPage.id,
      name: updatedPage.name,
      updatedAt: updatedPage.updatedAt.toISOString(),
    },
    { status: 200 }
  );
});
