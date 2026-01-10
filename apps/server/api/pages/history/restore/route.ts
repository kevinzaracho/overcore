import { withAuth } from "@/lib/auth-middleware";
import { canEditProject } from "@/lib/auth";
import { logger } from "@/lib/logger";
import prisma from "@/lib/prisma";
import { to } from "@/lib/to";
import { parseBody } from "@/lib/validation";
import { RestorePageHistorySchema } from "@shared/schemas";

export const POST = withAuth(async ({ request, auth }) => {
  const parsed = await parseBody(request, RestorePageHistorySchema);

  if (!parsed.success) {
    return Response.json(
      { error: true, message: "Invalid request data", details: parsed.error },
      { status: 400 }
    );
  }

  const { pageId, historyId } = parsed.data;

  // Get the page to check access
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
    logger.error("[pages/history/restore POST] Error fetching page:", pageErr);
    return Response.json(
      { error: true, message: "Unable to restore" },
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
  const [canEditErr, canEdit] = await to(canEditProject(auth.userId, page.projectId));

  if (canEditErr) {
    logger.error("[pages/history/restore POST] Error checking permissions:", canEditErr);
    return Response.json(
      { error: true, message: "Unable to verify permissions" },
      { status: 500 }
    );
  }

  if (!canEdit) {
    return Response.json(
      { error: true, message: "Cannot edit this page" },
      { status: 403 }
    );
  }

  // Get the history entry to restore
  const [historyErr, historyEntry] = await to(
    prisma.pageHistory.findUnique({
      where: { id: historyId, pageId },
      select: {
        id: true,
        nodesJson: true,
        settings: true,
        createdAt: true,
      },
    })
  );

  if (historyErr) {
    logger.error("[pages/history/restore POST] Error fetching history entry:", historyErr);
    return Response.json(
      { error: true, message: "Unable to restore" },
      { status: 500 }
    );
  }

  if (!historyEntry) {
    return Response.json(
      { error: true, message: "History entry not found" },
      { status: 404 }
    );
  }

  // Perform restore in a transaction:
  // 1. Save current state to history (as a backup before restore)
  // 2. Update page with the restored state
  const [txErr, result] = await to(
    prisma.$transaction(async (tx) => {
      // Save current state as a new history entry
      await tx.pageHistory.create({
        data: {
          pageId,
          userId: auth.userId,
          nodesJson: page.nodesJson ?? {},
          settings: page.settings ?? {},
          changeType: "update",
          description: "State before restore",
        },
      });

      // Update the page with the restored state
      const updated = await tx.page.update({
        where: { id: pageId },
        data: {
          nodesJson: historyEntry.nodesJson ?? {},
          settings: historyEntry.settings ?? {},
          updatedAt: new Date(),
        },
        select: {
          id: true,
          updatedAt: true,
        },
      });

      // Create a history entry for the restore action
      await tx.pageHistory.create({
        data: {
          pageId,
          userId: auth.userId,
          nodesJson: historyEntry.nodesJson ?? {},
          settings: historyEntry.settings ?? {},
          changeType: "restore",
          description: `Restored from ${historyEntry.createdAt.toISOString()}`,
        },
      });

      // Update project timestamp
      await tx.project.update({
        where: { id: page.projectId },
        data: { updatedAt: new Date() },
      });

      return updated;
    })
  );

  if (txErr || !result) {
    logger.error("[pages/history/restore POST] Transaction error:", txErr);
    return Response.json(
      { error: true, message: "Unable to restore" },
      { status: 500 }
    );
  }

  return Response.json(
    {
      success: true,
      pageId,
      restoredFromId: historyId,
      updatedAt: result.updatedAt.toISOString(),
    },
    { status: 200 }
  );
});
