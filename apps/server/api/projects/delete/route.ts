import { withProjectOwner } from "@/lib/auth-middleware";
import prisma from "@/lib/prisma";
import { noContent, notFound } from "@/lib/response";

export const DELETE = withProjectOwner(
  async ({ projectId }) => {
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      select: { id: true },
    });

    if (!project) {
      return notFound("Project not found");
    }

    await prisma.project.delete({
      where: { id: projectId },
    });

    return noContent();
  },
  { projectIdSource: "body", projectIdField: "projectId" }
);
