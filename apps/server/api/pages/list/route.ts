import { withProjectAuth } from "@/lib/auth-middleware";
import { logger } from "@/lib/logger";
import prisma from "@/lib/prisma";
import { to } from "@/lib/to";
import { ListPagesSchema } from "@shared/schemas";

export const GET = withProjectAuth(
  async ({ projectId }) => {
    const parseResult = ListPagesSchema.safeParse({ projectId });

    if (!parseResult.success) {
      return Response.json(
        { error: true, message: "Invalid request data", details: parseResult.error },
        { status: 400 }
      );
    }

    const [projectErr, project] = await to(
      prisma.project.findUnique({
        where: { id: projectId },
        select: {
          pages: {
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
      logger.error("[pages/list] Error fetching pages:", projectErr);
      return Response.json(
        { error: true, message: "Unable to fetch pages" },
        { status: 500 }
      );
    }

    if (!project) {
      return Response.json(
        { error: true, message: "Project not found" },
        { status: 404 }
      );
    }

    const pages = project.pages.map((page) => ({
      id: page.id,
      name: page.name,
      updatedAt: page.updatedAt.toISOString(),
    }));

    return Response.json(pages, { status: 200 });
  },
  { projectIdSource: "query", projectIdField: "projectId" }
);
