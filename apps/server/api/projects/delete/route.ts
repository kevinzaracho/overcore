import { logger } from "@/lib/logger";
import { withProjectOwner } from "@/lib/auth-middleware";
import prisma from "@/lib/prisma";
import { to } from "@/lib/to";

export const DELETE = withProjectOwner(
  async ({ projectId }) => {
    const [projectErr, project] = await to(
      prisma.project.findUnique({
        where: { id: projectId },
        select: { id: true },
      })
    );

    if (projectErr) {
      logger.error("[projects/delete] Error fetching project:", projectErr);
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

    const [deleteErr] = await to(
      prisma.project.delete({
        where: { id: projectId },
      })
    );

    if (deleteErr) {
      logger.error("[projects/delete] Error deleting project:", deleteErr);
      return Response.json(
        { error: true, message: "Unable to delete project" },
        { status: 500 }
      );
    }

    return new Response(null, { status: 204 });
  },
  { projectIdSource: "body", projectIdField: "projectId" }
);
