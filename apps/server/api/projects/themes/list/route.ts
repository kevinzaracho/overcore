import { isMemberOfProject } from "@/lib/auth";
import { withAuth } from "@/lib/auth-middleware";
import { logger } from "@/lib/logger";
import prisma from "@/lib/prisma";
import { to } from "@/lib/to";
import { ListProjectThemesSchema } from "@shared/schemas";

export const GET = withAuth(async ({ request, auth }) => {
  const { searchParams } = new URL(request.url);
  const parseResult = ListProjectThemesSchema.safeParse({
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
    logger.error("[themes/list] Error checking membership:", memberErr);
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
        themes: {
          where: {
            deletedAt: null,
          },
          select: {
            id: true,
            name: true,
            updatedAt: true,
          },
          orderBy: {
            updatedAt: "desc",
          },
        },
      },
    })
  );

  if (projectErr) {
    logger.error("[themes/list] Error fetching themes:", projectErr);
    return Response.json(
      { error: true, message: "Unable to fetch themes" },
      { status: 500 }
    );
  }

  if (!project) {
    return Response.json(
      { error: true, message: "Project not found" },
      { status: 404 }
    );
  }

  const themes = project.themes.map((theme) => ({
    id: theme.id,
    name: theme.name,
    updatedAt: theme.updatedAt.toISOString(),
  }));

  return Response.json(themes, { status: 200 });
});
