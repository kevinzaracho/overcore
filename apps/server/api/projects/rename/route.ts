import { withProjectOwner } from "@/lib/auth-middleware";
import prisma from "@/lib/prisma";
import { notFound, success, validationError } from "@/lib/response";
import { parseBody } from "@/lib/validation";
import { RenameProjectSchema } from "@shared/schemas";

export const PUT = withProjectOwner(
  async ({ request, projectId }) => {
    const parsed = await parseBody(request, RenameProjectSchema);

    if (!parsed.success) {
      return validationError(parsed.error);
    }

    const { name } = parsed.data;

    const project = await prisma.project.findUnique({
      where: { id: projectId },
      select: { id: true },
    });

    if (!project) {
      return notFound("Project not found");
    }

    const updatedProject = await prisma.project.update({
      where: { id: projectId },
      data: { name },
      select: {
        id: true,
        name: true,
        updatedAt: true,
      },
    });

    return success(updatedProject);
  },
  { projectIdSource: "body", projectIdField: "projectId" }
);
