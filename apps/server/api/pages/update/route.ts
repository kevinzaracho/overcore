import { withAuth } from "@/lib/auth-middleware";
import { canEditProject } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { to } from "@/lib/to";
import { parseBody } from "@/lib/validation";
import { UpdatePageSchema } from "@shared/schemas";

export const PUT = withAuth(async ({ request, auth }) => {
  const parsed = await parseBody(request, UpdatePageSchema);

  if (!parsed.success) {
    return Response.json(
      { error: true, message: "Invalid request data", details: parsed.error },
      { status: 400 }
    );
  }

  const { pageId, name, nodesJson, settings } = parsed.data;

  // Get the page and its project
  const [pageErr, page] = await to(
    prisma.page.findUnique({
      where: { id: pageId },
      select: {
        id: true,
        projectId: true,
      },
    })
  );

  if (pageErr) {
    console.error("[pages/update] Error fetching page:", pageErr);
    return Response.json({ error: true, message: "Unable to update page" }, { status: 500 });
  }

  if (!page) {
    return Response.json({ error: true, message: "Page not found" }, { status: 404 });
  }

  // Check if user can edit this project
  const [canEditErr, canEdit] = await to(canEditProject(auth.userId, page.projectId));

  if (canEditErr) {
    console.error("[pages/update] Error checking permissions:", canEditErr);
    return Response.json({ error: true, message: "Unable to verify permissions" }, { status: 500 });
  }

  if (!canEdit) {
    return Response.json({ error: true, message: "Cannot edit this page" }, { status: 403 });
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

  if (settings !== undefined) {
    updateData.settings = settings;
  }

  // Update page and project timestamp in a transaction
  const [txErr, updatedPage] = await to(
    prisma.$transaction(async (tx) => {
      const updated = await tx.page.update({
        where: { id: pageId },
        data: updateData,
        select: {
          id: true,
          name: true,
          updatedAt: true,
        },
      });

      await tx.project.update({
        where: { id: page.projectId },
        data: { updatedAt: new Date() },
      });

      return updated;
    })
  );

  if (txErr || !updatedPage) {
    console.error("[pages/update] Transaction error:", txErr);
    return Response.json({ error: true, message: "Unable to update page" }, { status: 500 });
  }

  return Response.json(
    {
      id: updatedPage.id,
      name: updatedPage.name,
      updatedAt: updatedPage.updatedAt.toISOString(),
    },
    { status: 200 }
  );
});
