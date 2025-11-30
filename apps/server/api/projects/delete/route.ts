import { getAuth, isProjectOwner } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { error, forbidden, noContent, notFound, unauthorized, validationError } from "@/lib/response";
import { parseBody } from "@/lib/validation";
import { DeleteProjectSchema } from "@shared/schemas";

export async function DELETE(request: Request) {
  const auth = await getAuth(request);

  if (!auth.authenticated) {
    return unauthorized();
  }

  const parsed = await parseBody(request, DeleteProjectSchema);

  if (!parsed.success) {
    return validationError(parsed.error);
  }

  const { projectId } = parsed.data;

  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: { id: true },
  });

  if (!project) {
    return notFound("Project not found");
  }

  const isOwner = await isProjectOwner(auth.userId, projectId);

  if (!isOwner) {
    return forbidden("Only project owners can delete projects");
  }

  await prisma.project.delete({
    where: { id: projectId },
  });

  return noContent();
}
