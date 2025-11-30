import { getAuth, isProjectOwner } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { forbidden, notFound, success, unauthorized, validationError } from "@/lib/response";
import { parseBody } from "@/lib/validation";
import { RenameProjectSchema } from "@shared/schemas";

export async function PUT(request: Request) {
  const auth = await getAuth(request);

  if (!auth.authenticated) {
    return unauthorized();
  }

  const parsed = await parseBody(request, RenameProjectSchema);

  if (!parsed.success) {
    return validationError(parsed.error);
  }

  const { projectId, name } = parsed.data;

  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: { id: true },
  });

  if (!project) {
    return notFound("Project not found");
  }

  const isOwner = await isProjectOwner(auth.userId, projectId);

  if (!isOwner) {
    return forbidden("Only project owners can rename projects");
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
}
