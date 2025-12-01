import { withAuth } from "@/lib/auth-middleware";
import { canEditProject } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { notFound, success, validationError, forbidden } from "@/lib/response";
import { parseBody } from "@/lib/validation";
import { DeletePageSchema } from "@shared/schemas";

export const DELETE = withAuth(async ({ request, auth }) => {
  const parsed = await parseBody(request, DeletePageSchema);

  if (!parsed.success) {
    return validationError(parsed.error);
  }

  const { pageId } = parsed.data;

  // Get the page and its project
  const page = await prisma.page.findUnique({
    where: { id: pageId },
    select: {
      id: true,
      projectId: true,
    },
  });

  if (!page) {
    return notFound("Page not found");
  }

  // Check if user can edit this project
  const canEdit = await canEditProject(auth.userId, page.projectId);
  if (!canEdit) {
    return forbidden("Cannot delete this page");
  }

  await prisma.page.delete({
    where: { id: pageId },
  });

  // Update project's updatedAt timestamp
  await prisma.project.update({
    where: { id: page.projectId },
    data: { updatedAt: new Date() },
  });

  return success({ deleted: true });
});
