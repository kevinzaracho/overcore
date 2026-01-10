import { canEditProject, isMemberOfProject } from "@/lib/auth";
import { withAuth } from "@/lib/auth-middleware";
import { logger } from "@/lib/logger";
import prisma from "@/lib/prisma";
import { to } from "@/lib/to";
import { parseBody } from "@/lib/validation";
import { GetCurrentThemeSchema, SetCurrentThemeSchema } from "@shared/schemas";

export const GET = withAuth(async ({ request, auth }) => {
  const { searchParams } = new URL(request.url);
  const parseResult = GetCurrentThemeSchema.safeParse({
    projectId: searchParams.get("projectId"),
  });

  if (!parseResult.success) {
    return Response.json(
      { error: true, message: "Invalid request data", details: parseResult.error },
      { status: 400 }
    );
  }

  const { projectId } = parseResult.data;

  const [memberErr, isMember] = await to(isMemberOfProject(auth.userId, projectId));

  if (memberErr) {
    logger.error("[themes/current GET] Error checking membership:", memberErr);
    return Response.json(
      { error: true, message: "Unable to verify access" },
      { status: 500 }
    );
  }

  if (!isMember) {
    return Response.json(
      { error: true, message: "Project not found" },
      { status: 404 }
    );
  }

  const [projectErr, project] = await to(
    prisma.project.findUnique({
      where: { id: projectId },
      select: {
        currentThemeId: true,
        currentTheme: {
          select: {
            id: true,
            name: true,
            json: true,
          },
        },
      },
    })
  );

  if (projectErr) {
    logger.error("[themes/current GET] Error fetching project:", projectErr);
    return Response.json(
      { error: true, message: "Unable to fetch project" },
      { status: 500 }
    );
  }

  if (!project) {
    return Response.json(
      { error: true, message: "Project not found" },
      { status: 404 }
    );
  }

  const response = project.currentTheme
    ? {
        themeId: project.currentTheme.id,
        name: project.currentTheme.name,
        json: typeof project.currentTheme.json === "string" 
          ? JSON.parse(project.currentTheme.json) 
          : project.currentTheme.json,
      }
    : null;

  return Response.json(response, { status: 200 });
});

export const POST = withAuth(async ({ request, auth }) => {
  const parsed = await parseBody(request, SetCurrentThemeSchema);

  if (!parsed.success) {
    return Response.json(
      { error: true, message: "Invalid request data", details: parsed.error },
      { status: 400 }
    );
  }

  const { projectId, themeId } = parsed.data;

  // Check if user can edit the project (owner or editor)
  const [canEditErr, canEdit] = await to(canEditProject(auth.userId, projectId));

  if (canEditErr) {
    logger.error("[themes/current POST] Error checking edit permission:", canEditErr);
    return Response.json(
      { error: true, message: "Unable to verify access" },
      { status: 500 }
    );
  }

  if (!canEdit) {
    return Response.json(
      { error: true, message: "You don't have permission to change the current theme" },
      { status: 403 }
    );
  }

  // If themeId is provided, verify the theme belongs to this project
  if (themeId !== null) {
    const [themeErr, theme] = await to(
      prisma.theme.findFirst({
        where: {
          id: themeId,
          projectId,
        },
      })
    );

    if (themeErr) {
      logger.error("[themes/current POST] Error fetching theme:", themeErr);
      return Response.json(
        { error: true, message: "Unable to verify theme" },
        { status: 500 }
      );
    }

    if (!theme) {
      return Response.json(
        { error: true, message: "Theme not found in this project" },
        { status: 404 }
      );
    }
  }

  // Update the project's current theme
  const [updateErr] = await to(
    prisma.project.update({
      where: { id: projectId },
      data: { currentThemeId: themeId },
    })
  );

  if (updateErr) {
    logger.error("[themes/current POST] Error updating project:", updateErr);
    return Response.json(
      { error: true, message: "Unable to update current theme" },
      { status: 500 }
    );
  }

  return Response.json({ success: true }, { status: 200 });
});
