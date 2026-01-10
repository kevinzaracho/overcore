import { logger } from "@/lib/logger";
import { withAuth } from "@/lib/auth-middleware";
import prisma from "@/lib/prisma";
import { to } from "@/lib/to";
import { ListPreviewsByPageSchema, ListMyPreviewsSchema } from "@shared/schemas";
import { isMemberOfProject } from "@/lib/auth";

/**
 * GET /api/preview/list?pageId=xxx
 * Lists previews for a specific page (requires project membership)
 * 
 * GET /api/preview/list?mine=true&limit=20&cursor=xxx
 * Lists previews created by the current user
 */
export const GET = withAuth(async ({ request, auth }) => {
  const { searchParams } = new URL(request.url);
  
  // Check if requesting user's own previews
  if (searchParams.get("mine") === "true") {
    const parseResult = ListMyPreviewsSchema.safeParse({
      limit: searchParams.get("limit") ? parseInt(searchParams.get("limit")!) : 20,
      cursor: searchParams.get("cursor") ?? undefined,
    });

    if (!parseResult.success) {
      return Response.json(
        { error: true, message: "Invalid request data", details: parseResult.error },
        { status: 400 }
      );
    }

    const { limit, cursor } = parseResult.data;

    // Build find options
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const findOptions: Record<string, any> = {
      where: { createdById: auth.userId },
      take: limit + 1, // Fetch one extra to determine if there are more
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        pageName: true,
        sourcePageId: true,
        createdAt: true,
        expiresAt: true,
        isPublic: true,
        viewCount: true,
      },
    };

    if (cursor) {
      findOptions.cursor = { id: cursor };
      findOptions.skip = 1;
    }

    const [previewsErr, previews] = await to(
      prisma.pagePreview.findMany(findOptions)
    );

    if (previewsErr) {
      logger.error("[preview/list] Error fetching user previews:", previewsErr);
      return Response.json(
        { error: true, message: "Unable to fetch previews" },
        { status: 500 }
      );
    }

    const hasMore = (previews?.length ?? 0) > limit;
    const items = hasMore ? previews!.slice(0, limit) : (previews ?? []);
    const nextCursor = hasMore ? items[items.length - 1]?.id : null;

    return Response.json({
      items: items.map((p) => ({
        ...p,
        createdAt: p.createdAt.toISOString(),
        expiresAt: p.expiresAt?.toISOString() ?? null,
      })),
      nextCursor,
    });
  }

  // List previews by page
  const parseResult = ListPreviewsByPageSchema.safeParse({
    pageId: searchParams.get("pageId"),
  });

  if (!parseResult.success) {
    return Response.json(
      { error: true, message: "Invalid request data", details: parseResult.error },
      { status: 400 }
    );
  }

  const { pageId } = parseResult.data;

  // Get the page to check project membership
  const [pageErr, page] = await to(
    prisma.page.findUnique({
      where: { id: pageId },
      select: { projectId: true },
    })
  );

  if (pageErr) {
    logger.error("[preview/list] Error fetching page:", pageErr);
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

  // Verify user has access to the project
  const [memberErr, isMember] = await to(
    isMemberOfProject(auth.userId, page.projectId)
  );

  if (memberErr) {
    logger.error("[preview/list] Error checking membership:", memberErr);
    return Response.json(
      { error: true, message: "Unable to verify access" },
      { status: 500 }
    );
  }

  if (!isMember) {
    return Response.json(
      { error: true, message: "Access denied" },
      { status: 403 }
    );
  }

  // Fetch previews for this page
  const [previewsErr, previews] = await to(
    prisma.pagePreview.findMany({
      where: { sourcePageId: pageId },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        pageName: true,
        sourcePageId: true,
        createdAt: true,
        expiresAt: true,
        isPublic: true,
        viewCount: true,
      },
    })
  );

  if (previewsErr) {
    logger.error("[preview/list] Error fetching previews:", previewsErr);
    return Response.json(
      { error: true, message: "Unable to fetch previews" },
      { status: 500 }
    );
  }

  return Response.json({
    items: (previews ?? []).map((p) => ({
      ...p,
      createdAt: p.createdAt.toISOString(),
      expiresAt: p.expiresAt?.toISOString() ?? null,
    })),
  });
});
