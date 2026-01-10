import { logger } from "@/lib/logger";
import { isMemberOfProject, isProjectOwner } from "@/lib/auth";
import { withAuth } from "@/lib/auth-middleware";
import { GetThemeSchema, UpdateThemeSchema, DeleteThemeSchema } from "@shared/schemas";
import prisma from "@/lib/prisma";
import { to } from "@/lib/to";
import { parseBody } from "@/lib/validation";

function normalizeThemeJson(value: unknown) {
  if (typeof value === "string") {
    try {
      return JSON.parse(value);
    } catch {
      return value;
    }
  }

  return value;
}

export const GET = withAuth(async ({ request, auth }) => {
  const { searchParams } = new URL(request.url);
  const parseResult = GetThemeSchema.safeParse({
    themeId: searchParams.get("themeId"),
  });

  if (!parseResult.success) {
    return Response.json(
      { error: true, message: "Invalid request data", details: parseResult.error },
      { status: 400 }
    );
  }

  const { themeId } = parseResult.data;

  const [themeErr, theme] = await to(
    prisma.theme.findUnique({
      where: { id: themeId },
      select: {
        id: true,
        name: true,
        projectId: true,
        json: true,
        updatedAt: true,
        createdAt: true,
      },
    })
  );

  if (themeErr) {
    logger.error("[themes/edit GET] Error fetching theme:", themeErr);
    return Response.json(
      { error: true, message: "Unable to fetch theme" },
      { status: 500 }
    );
  }

  if (!theme) {
    return Response.json(
      { error: true, message: "Theme not found" },
      { status: 404 }
    );
  }

  // Check if user is member of the project
  const [memberErr, isMember] = await to(isMemberOfProject(auth.userId, theme.projectId));

  if (memberErr) {
    logger.error("[themes/edit GET] Error checking membership:", memberErr);
    return Response.json(
      { error: true, message: "Unable to verify access" },
      { status: 500 }
    );
  }

  if (!isMember) {
    return Response.json(
      { error: true, message: "Theme not found" },
      { status: 404 }
    );
  }

  return Response.json(
    {
      name: theme.name,
      json: normalizeThemeJson(theme.json),
    },
    { status: 200 }
  );
});

export const PUT = withAuth(async ({ request, auth }) => {
  const parsed = await parseBody(request, UpdateThemeSchema);

  if (!parsed.success) {
    return Response.json(
      { error: true, message: "Invalid request data", details: parsed.error },
      { status: 400 }
    );
  }

  const { themeId, name, json } = parsed.data;

  const [themeErr, theme] = await to(
    prisma.theme.findUnique({
      where: { id: themeId },
      select: {
        id: true,
        projectId: true,
        json: true, // Include current json for history
      },
    })
  );

  if (themeErr) {
    logger.error("[themes/edit PUT] Error fetching theme:", themeErr);
    return Response.json(
      { error: true, message: "Unable to fetch theme" },
      { status: 500 }
    );
  }

  if (!theme) {
    return Response.json(
      { error: true, message: "Theme not found" },
      { status: 404 }
    );
  }

  const [ownerErr, isOwner] = await to(isProjectOwner(auth.userId, theme.projectId));

  if (ownerErr) {
    logger.error("[themes/edit PUT] Error checking ownership:", ownerErr);
    return Response.json(
      { error: true, message: "Unable to verify access" },
      { status: 500 }
    );
  }

  if (!isOwner) {
    return Response.json(
      { error: true, message: "Only project owners can update themes" },
      { status: 403 }
    );
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const data: { name?: string; json?: any } = {};

  if (typeof name === "string") {
    data.name = name;
  }

  if (json !== undefined) {
    // Prisma handles JSON serialization - don't stringify manually
    data.json = json;
  }

  // Determine if this is a content change (json changed)
  const isContentChange = json !== undefined;

  // Update theme in a transaction, creating history entry if content changed
  const [txErr, updatedTheme] = await to(
    prisma.$transaction(async (tx) => {
      // Create history entry if content changed (save state BEFORE the update)
      if (isContentChange) {
        await tx.themeHistory.create({
          data: {
            themeId,
            userId: auth.userId,
            json: theme.json ?? {},
            changeType: "update",
            description: null,
          },
        });
      }

      const updated = await tx.theme.update({
        where: { id: themeId },
        data,
        select: {
          id: true,
          name: true,
          projectId: true,
        },
      });

      // Touch the project to update its updatedAt
      await tx.project.update({
        where: { id: updated.projectId },
        data: { updatedAt: new Date() },
      });

      return updated;
    })
  );

  if (txErr || !updatedTheme) {
    logger.error("[themes/edit PUT] Error updating theme:", txErr);
    return Response.json(
      { error: true, message: "Unable to update theme" },
      { status: 500 }
    );
  }

  return Response.json(
    { id: updatedTheme.id, name: updatedTheme.name },
    { status: 200 }
  );
});

export const DELETE = withAuth(async ({ request, auth }) => {
  const parsed = await parseBody(request, DeleteThemeSchema);

  if (!parsed.success) {
    return Response.json(
      { error: true, message: "Invalid request data", details: parsed.error },
      { status: 400 }
    );
  }

  const { themeId } = parsed.data;

  const [themeErr, theme] = await to(
    prisma.theme.findUnique({
      where: { id: themeId },
      select: {
        id: true,
        projectId: true,
      },
    })
  );

  if (themeErr) {
    logger.error("[themes/edit DELETE] Error fetching theme:", themeErr);
    return Response.json(
      { error: true, message: "Unable to fetch theme" },
      { status: 500 }
    );
  }

  if (!theme) {
    return Response.json(
      { error: true, message: "Theme not found" },
      { status: 404 }
    );
  }

  const [ownerErr, isOwner] = await to(isProjectOwner(auth.userId, theme.projectId));

  if (ownerErr) {
    logger.error("[themes/edit DELETE] Error checking ownership:", ownerErr);
    return Response.json(
      { error: true, message: "Unable to verify access" },
      { status: 500 }
    );
  }

  if (!isOwner) {
    return Response.json(
      { error: true, message: "Only project owners can delete themes" },
      { status: 403 }
    );
  }

  const [deleteErr] = await to(
    prisma.theme.delete({
      where: { id: themeId },
    })
  );

  if (deleteErr) {
    logger.error("[themes/edit DELETE] Error deleting theme:", deleteErr);
    return Response.json(
      { error: true, message: "Unable to delete theme" },
      { status: 500 }
    );
  }

  // Touch the project to update its updatedAt
  await to(
    prisma.project.update({
      where: { id: theme.projectId },
      data: { updatedAt: new Date() },
    })
  );

  return new Response(null, { status: 204 });
});
