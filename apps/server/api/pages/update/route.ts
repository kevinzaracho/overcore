import { withAuth } from "@/lib/auth-middleware";
import { canEditProject } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { notFound, success, validationError, forbidden } from "@/lib/response";
import { parseBody } from "@/lib/validation";
import { UpdatePageSchema } from "@shared/schemas";

export const PUT = withAuth(async ({ request, auth }) => {
  const parsed = await parseBody(request, UpdatePageSchema);

  if (!parsed.success) {
    return validationError(parsed.error);
  }

  const { pageId, name, nodesJson } = parsed.data;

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
    return forbidden("Cannot edit this page");
  }

  // Build update data - use Prisma.JsonValue for nodesJson
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const updateData: Record<string, any> = {
    updatedAt: new Date(),
  };

  if (name !== undefined) {
    updateData.name = name;
  }

  if (nodesJson !== undefined) {
    updateData.nodesJson = nodesJson;
  }

  const updatedPage = await prisma.page.update({
    where: { id: pageId },
    data: updateData,
    select: {
      id: true,
      name: true,
      updatedAt: true,
    },
  });

  // Update project's updatedAt timestamp
  await prisma.project.update({
    where: { id: page.projectId },
    data: { updatedAt: new Date() },
  });

  return success({
    id: updatedPage.id,
    name: updatedPage.name,
    updatedAt: updatedPage.updatedAt.toISOString(),
  });
});
