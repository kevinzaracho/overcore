import { withProjectEditor } from "@/lib/auth-middleware";
import prisma from "@/lib/prisma";
import { notFound, success, validationError } from "@/lib/response";
import { parseBody } from "@/lib/validation";
import { NewPageSchema, createDefaultPageNodes } from "@shared/schemas";

export const POST = withProjectEditor(
  async ({ request, projectId }) => {
    const parsed = await parseBody(request, NewPageSchema);

    if (!parsed.success) {
      return validationError(parsed.error);
    }

    const { name, nodesJson } = parsed.data;

    const project = await prisma.project.findUnique({
      where: { id: projectId },
      select: { id: true },
    });

    if (!project) {
      return notFound("Project not found");
    }

    // Use provided nodesJson or create a default empty page
    const pageNodesJson = nodesJson ?? createDefaultPageNodes();

    const page = await prisma.page.create({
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

    // Update project's updatedAt timestamp
    await prisma.project.update({
      where: { id: projectId },
      data: { updatedAt: new Date() },
    });

    return success({ id: page.id, name: page.name }, 201);
  },
  { projectIdSource: "body", projectIdField: "projectId" }
);
