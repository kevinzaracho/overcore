import { withProjectAuth } from "@/lib/auth-middleware";
import prisma from "@/lib/prisma";
import { notFound, success, validationError } from "@/lib/response";
import { ListPagesSchema } from "@shared/schemas";

export const GET = withProjectAuth(
  async ({ projectId }) => {
    const parseResult = ListPagesSchema.safeParse({ projectId });

    if (!parseResult.success) {
      return validationError(parseResult.error);
    }

    const project = await prisma.project.findUnique({
      where: { id: projectId },
      select: {
        pages: {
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

    const pages = project.pages.map((page) => ({
      id: page.id,
      name: page.name,
      updatedAt: page.updatedAt.toISOString(),
    }));

    return success(pages);
  },
  { projectIdSource: "query", projectIdField: "projectId" }
);
