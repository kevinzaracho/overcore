import { withAuth } from "@/lib/auth-middleware";
import { isMemberOfProject } from "@/lib/auth";
import { logger } from "@/lib/logger";
import prisma from "@/lib/prisma";
import { to } from "@/lib/to";
import { GetPageSchema } from "@shared/schemas";

export const GET = withAuth(async ({ request, auth }) => {
  const { searchParams } = new URL(request.url);
  const parseResult = GetPageSchema.safeParse({
    pageId: searchParams.get("pageId"),
  });

  if (!parseResult.success) {
    return Response.json(
      { error: true, message: "Invalid request data", details: parseResult.error },
      { status: 400 }
    );
  }

  const { pageId } = parseResult.data;

  const [pageErr, page] = await to(
    prisma.page.findUnique({
      where: { id: pageId },
      select: {
        id: true,
        name: true,
        nodesJson: true,
        settings: true,
        updatedAt: true,
        projectId: true,
      },
    })
  );

  if (pageErr) {
    logger.error("[pages/get] Error fetching page:", pageErr);
    return Response.json(
      { error: true, message: "Unable to fetch page" },
      { status: 500 }
    );
  }

  if (!page) {
    return Response.json(
      { error: true, message: "Page not found" },
      { status: 404 }
    );
  }

  // Check if user is a member of the project
  const [memberErr, isMember] = await to(
    isMemberOfProject(auth.userId, page.projectId)
  );

  if (memberErr) {
    logger.error("[pages/get] Error checking membership:", memberErr);
    return Response.json(
      { error: true, message: "Unable to verify access" },
      { status: 500 }
    );
  }

  if (!isMember) {
    return Response.json(
      { error: true, message: "Not a member of this project" },
      { status: 403 }
    );
  }

  return Response.json({
    id: page.id,
    name: page.name,
    nodesJson: page.nodesJson,
    settings: page.settings,
    updatedAt: page.updatedAt.toISOString(),
  }, { status: 200 });
});
