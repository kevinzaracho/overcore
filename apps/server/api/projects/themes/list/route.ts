import { getAuth, isMemberOfProject } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { notFound, success, unauthorized, validationError } from "@/lib/response";
import { ListProjectThemesSchema } from "@shared/schemas";

export async function GET(request: Request) {
  const auth = await getAuth(request);

  if (!auth.authenticated) {
    return unauthorized();
  }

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
}
