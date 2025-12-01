import { withAuth } from "@/lib/auth-middleware";
import { isMemberOfProject } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { notFound, success, validationError, forbidden } from "@/lib/response";
import { GetPageSchema } from "@shared/schemas";

export const GET = withAuth(async ({ request, auth }) => {
  const { searchParams } = new URL(request.url);
  const parseResult = GetPageSchema.safeParse({
    pageId: searchParams.get("pageId"),
  });

  if (!parseResult.success) {
    return validationError(parseResult.error);
  }

  const { pageId } = parseResult.data;

  const page = await prisma.page.findUnique({
    where: { id: pageId },
    select: {
      id: true,
      name: true,
      nodesJson: true,
      updatedAt: true,
      projectId: true,
    },
  });

  if (!page) {
    return notFound("Page not found");
  }

  // Check if user is a member of the project
  const isMember = await isMemberOfProject(auth.userId, page.projectId);
  if (!isMember) {
    return forbidden("Not a member of this project");
  }

  return success({
    id: page.id,
    name: page.name,
    nodesJson: page.nodesJson,
    updatedAt: page.updatedAt.toISOString(),
  });
});
