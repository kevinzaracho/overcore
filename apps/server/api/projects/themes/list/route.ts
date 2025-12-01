import { isMemberOfProject } from "@/lib/auth";
import { withAuth } from "@/lib/auth-middleware";
import prisma from "@/lib/prisma";
import { notFound, success, validationError } from "@/lib/response";
import { ListProjectThemesSchema } from "@shared/schemas";

export const GET = withAuth(async ({ request, auth }) => {
  const { searchParams } = new URL(request.url);
  const parseResult = ListProjectThemesSchema.safeParse({
    projectId: searchParams.get("projectId"),
  });

  if (!parseResult.success) {
    return validationError(parseResult.error);
  }

  const { projectId } = parseResult.data;

  const isMember = await isMemberOfProject(auth.userId, projectId);

  if (!isMember) {
    return notFound("Project not found");
  }

  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: {
      themes: {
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
  });

  if (!project) {
    return notFound("Project not found");
  }

  const themes = project.themes.map((theme) => ({
    id: theme.id,
    name: theme.name,
    updatedAt: theme.updatedAt.toISOString(),
  }));

  return success(themes);
});
