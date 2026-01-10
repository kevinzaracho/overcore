import { withAuth } from "@/lib/auth-middleware";
import { isProjectOwner } from "@/lib/auth";
import { logger } from "@/lib/logger";
import prisma from "@/lib/prisma";
import { to } from "@/lib/to";
import { parseBody } from "@/lib/validation";
import { RestoreThemeHistorySchema } from "@shared/schemas";

export const POST = withAuth(async ({ request, auth }) => {
  const parsed = await parseBody(request, RestoreThemeHistorySchema);

  if (!parsed.success) {
    return Response.json(
      { error: true, message: "Invalid request data", details: parsed.error },
      { status: 400 }
    );
  }

  const { themeId, historyId } = parsed.data;

  // Get the theme to check access
  const [themeErr, theme] = await to(
    prisma.theme.findUnique({
      where: { id: themeId },
      select: {
        id: true,
        projectId: true,
        json: true,
      },
    })
  );

  if (themeErr) {
    logger.error("[themes/history/restore POST] Error fetching theme:", themeErr);
    return Response.json(
      { error: true, message: "Unable to restore" },
      { status: 500 }
    );
  }

  if (!theme) {
    return Response.json(
      { error: true, message: "Theme not found" },
      { status: 404 }
    );
  }

  // Check if user is project owner (only owners can modify themes)
  const [ownerErr, isOwner] = await to(isProjectOwner(auth.userId, theme.projectId));

  if (ownerErr) {
    logger.error("[themes/history/restore POST] Error checking permissions:", ownerErr);
    return Response.json(
      { error: true, message: "Unable to verify permissions" },
      { status: 500 }
    );
  }

  if (!isOwner) {
    return Response.json(
      { error: true, message: "Only project owners can restore themes" },
      { status: 403 }
    );
  }

  // Get the history entry to restore
  const [historyErr, historyEntry] = await to(
    prisma.themeHistory.findUnique({
      where: { id: historyId, themeId },
      select: {
        id: true,
        json: true,
        createdAt: true,
      },
    })
  );

  if (historyErr) {
    logger.error("[themes/history/restore POST] Error fetching history entry:", historyErr);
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
  // 2. Update theme with the restored state
  const [txErr, result] = await to(
    prisma.$transaction(async (tx) => {
      // Save current state as a new history entry
      await tx.themeHistory.create({
        data: {
          themeId,
          userId: auth.userId,
          json: theme.json ?? {},
          changeType: "update",
          description: "State before restore",
        },
      });

      // Update the theme with the restored state
      const updated = await tx.theme.update({
        where: { id: themeId },
        data: {
          json: historyEntry.json ?? {},
          updatedAt: new Date(),
        },
        select: {
          id: true,
          updatedAt: true,
        },
      });

      // Create a history entry for the restore action
      await tx.themeHistory.create({
        data: {
          themeId,
          userId: auth.userId,
          json: historyEntry.json ?? {},
          changeType: "restore",
          description: `Restored from ${historyEntry.createdAt.toISOString()}`,
        },
      });

      // Update project timestamp
      await tx.project.update({
        where: { id: theme.projectId },
        data: { updatedAt: new Date() },
      });

      return updated;
    })
  );

  if (txErr || !result) {
    logger.error("[themes/history/restore POST] Transaction error:", txErr);
    return Response.json(
      { error: true, message: "Unable to restore" },
      { status: 500 }
    );
  }

  return Response.json(
    {
      success: true,
      themeId,
      restoredFromId: historyId,
      updatedAt: result.updatedAt.toISOString(),
    },
    { status: 200 }
  );
});
