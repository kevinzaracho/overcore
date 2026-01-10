import { withProjectEditor } from "@/lib/auth-middleware";
import { logger } from "@/lib/logger";
import prisma from "@/lib/prisma";
import { to } from "@/lib/to";
import { parseBody } from "@/lib/validation";
import { NewPageSchema, createDefaultPageNodes } from "@shared/schemas";

export const POST = withProjectEditor(
  async ({ request, projectId }) => {
    const parsed = await parseBody(request, NewPageSchema);

    if (!parsed.success) {
      return Response.json(
        { error: true, message: "Invalid request data", details: parsed.error },
        { status: 400 }
      );
    }

    const { name, nodesJson } = parsed.data;

    const [projectErr, project] = await to(
      prisma.project.findUnique({
        where: { id: projectId },
        select: { id: true },
      })
    );

    if (projectErr) {
      logger.error("[pages/new] Error checking project:", projectErr);
      return Response.json(
        { error: true, message: "Unable to create page" },
        { status: 500 }
      );
    }

    if (!project) {
      return Response.json(
        { error: true, message: "Project not found" },
        { status: 404 }
      );
    }

    // Use provided nodesJson or create a default empty page
    const pageNodesJson = nodesJson ?? createDefaultPageNodes();

    // Create page and update project timestamp in a transaction
    const [txErr, result] = await to(
      prisma.$transaction(async (tx) => {
        const page = await tx.page.create({
          data: {
            name,
            projectId,
            nodesJson: JSON.parse(JSON.stringify(pageNodesJson)),
          },
          select: {
            id: true,
            name: true,
          },
        });

        await tx.project.update({
          where: { id: projectId },
          data: { updatedAt: new Date() },
        });

        return page;
      })
    );

    if (txErr || !result) {
      logger.error("[pages/new] Transaction error:", txErr);
      return Response.json(
        { error: true, message: "Unable to create page" },
        { status: 500 }
      );
    }

    return Response.json({ id: result.id, name: result.name }, { status: 201 });
  },
  { projectIdSource: "body", projectIdField: "projectId" }
);
