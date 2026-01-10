import { logger } from "@/lib/logger";
import { withProjectOwner } from "@/lib/auth-middleware";
import prisma from "@/lib/prisma";
import { to } from "@/lib/to";
import { parseBody } from "@/lib/validation";
import { RenameProjectSchema } from "@shared/schemas";

export const PUT = withProjectOwner(
  async ({ request, projectId }) => {
    const parsed = await parseBody(request, RenameProjectSchema);

    if (!parsed.success) {
      return Response.json(
        { error: true, message: "Invalid request data", details: parsed.error },
        { status: 400 }
      );
    }

    const { name } = parsed.data;

    const [projectErr, project] = await to(
      prisma.project.findUnique({
        where: { id: projectId },
        select: { id: true },
      })
    );

    if (projectErr) {
      logger.error("[projects/rename] Error fetching project:", projectErr);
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

    const [updateErr, updatedProject] = await to(
      prisma.project.update({
        where: { id: projectId },
        data: { name },
        select: {
          id: true,
          name: true,
          updatedAt: true,
        },
      })
    );

    if (updateErr || !updatedProject) {
      logger.error("[projects/rename] Error updating project:", updateErr);
      return Response.json(
        { error: true, message: "Unable to rename project" },
        { status: 500 }
      );
    }

    return Response.json(updatedProject, { status: 200 });
  },
  { projectIdSource: "body", projectIdField: "projectId" }
);
