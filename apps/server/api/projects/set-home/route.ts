import { withProjectEditor } from "@/lib/auth-middleware";
import { logger } from "@/lib/logger";
import prisma from "@/lib/prisma";
import { to } from "@/lib/to";
import { parseBody } from "@/lib/validation";
import { SetHomePageSchema } from "@shared/schemas";

export const PUT = withProjectEditor(
  async ({ request, projectId }) => {
    const parsed = await parseBody(request, SetHomePageSchema);

    if (!parsed.success) {
      return Response.json(
        { error: true, message: "Invalid request data", details: parsed.error },
        { status: 400 }
      );
    }

    const { pageId } = parsed.data;

    // If setting a page as home, verify it belongs to this project
    if (pageId) {
      const [pageErr, page] = await to(
        prisma.page.findUnique({
          where: { id: pageId, deletedAt: null },
          select: { id: true, projectId: true },
        })
      );

      if (pageErr) {
        logger.error("[projects/set-home] Error checking page:", pageErr);
        return Response.json(
          { error: true, message: "Unable to set home page" },
          { status: 500 }
        );
      }

      if (!page || page.projectId !== projectId) {
        return Response.json(
          { error: true, message: "Page not found in this project" },
          { status: 404 }
        );
      }
    }

    const [updateErr] = await to(
      prisma.project.update({
        where: { id: projectId },
        data: {
          homePageId: pageId,
          updatedAt: new Date(),
        },
      })
    );

    if (updateErr) {
      logger.error("[projects/set-home] Error updating project:", updateErr);
      return Response.json(
        { error: true, message: "Unable to set home page" },
        { status: 500 }
      );
    }

    return Response.json({ homePageId: pageId }, { status: 200 });
  },
  { projectIdSource: "body", projectIdField: "projectId" }
);
