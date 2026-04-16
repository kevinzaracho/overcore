import { withAuth } from "@/lib/auth-middleware";
import { logger } from "@/lib/logger";
import prisma from "@/lib/prisma";
import { to } from "@/lib/to";
import { parseBody } from "@/lib/validation";
import { DuplicatePageSchema } from "@shared/schemas";
import { hasMinimumRole, ProjectRole } from "@shared/roles";

export const POST = withAuth(async ({ request, auth }) => {
  const parsed = await parseBody(request, DuplicatePageSchema);

  if (!parsed.success) {
    return Response.json(
      { error: true, message: "Invalid request data", details: parsed.error },
      { status: 400 }
    );
  }

  const { pageId, name: customName } = parsed.data;

  // Get original page data + membership in a single query
  const [pageErr, page] = await to(
    prisma.page.findUnique({
      where: { id: pageId, deletedAt: null },
      select: {
        id: true,
        name: true,
        projectId: true,
        nodesJson: true,
        settings: true,
        project: {
          select: {
            members: {
              where: { userId: auth.userId, deletedAt: null },
              select: { role: true },
            },
          },
        },
      },
    })
  );

  if (pageErr) {
    logger.error("[pages/duplicate] Error fetching page:", pageErr);
    return Response.json(
      { error: true, message: "Unable to duplicate page" },
      { status: 500 }
    );
  }

  if (!page) {
    return Response.json(
      { error: true, message: "Page not found" },
      { status: 404 }
    );
  }

  // Check permission
  const memberRole = page.project.members[0]?.role;
  if (!memberRole || !hasMinimumRole(memberRole, ProjectRole.EDITOR)) {
    return Response.json(
      { error: true, message: "Cannot duplicate this page" },
      { status: 403 }
    );
  }

  const duplicateName = customName ?? `${page.name} (copy)`;

  // Create duplicate page and update project timestamp in a transaction
  const [txErr, result] = await to(
    prisma.$transaction(async (tx) => {
      const newPage = await tx.page.create({
        data: {
          name: duplicateName,
          projectId: page.projectId,
          nodesJson: page.nodesJson ?? {},
          settings: page.settings ?? undefined,
        },
        select: {
          id: true,
          name: true,
        },
      });

      await tx.project.update({
        where: { id: page.projectId },
        data: { updatedAt: new Date() },
      });

      return newPage;
    })
  );

  if (txErr || !result) {
    logger.error("[pages/duplicate] Transaction error:", txErr);
    return Response.json(
      { error: true, message: "Unable to duplicate page" },
      { status: 500 }
    );
  }

  return Response.json({ id: result.id, name: result.name }, { status: 201 });
});
