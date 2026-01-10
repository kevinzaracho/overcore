import { withAuth } from "@/lib/auth-middleware";
import { isMemberOfProject } from "@/lib/auth";
import { logger } from "@/lib/logger";
import { minioClient } from "@/lib/minioClient";
import prisma from "@/lib/prisma";
import { to } from "@/lib/to";
import { GetPageHistorySchema } from "@shared/schemas";

const AVATAR_BUCKET = "avatar";
const AVATAR_EXPIRES_IN_SECONDS = 60 * 60 * 24 * 7; // 7 days

export const GET = withAuth(async ({ request, auth }) => {
  const { searchParams } = new URL(request.url);
  
  const parseResult = GetPageHistorySchema.safeParse({
    pageId: searchParams.get("pageId"),
    limit: searchParams.get("limit") ? parseInt(searchParams.get("limit")!) : undefined,
    cursor: searchParams.get("cursor") || undefined,
  });

  if (!parseResult.success) {
    return Response.json(
      { error: true, message: "Invalid request data", details: parseResult.error },
      { status: 400 }
    );
  }

  const { pageId, limit, cursor } = parseResult.data;

  // Get the page to check access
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
    logger.error("[pages/history GET] Error fetching page:", pageErr);
    return Response.json(
      { error: true, message: "Unable to fetch history" },
      { status: 500 }
    );
  }

  if (!page) {
    return Response.json(
      { error: true, message: "Page not found" },
      { status: 404 }
    );
  }

  // Check if user is member of the project
  const [memberErr, isMember] = await to(isMemberOfProject(auth.userId, page.projectId));

  if (memberErr) {
    logger.error("[pages/history GET] Error checking membership:", memberErr);
    return Response.json(
      { error: true, message: "Unable to verify access" },
      { status: 500 }
    );
  }

  if (!isMember) {
    return Response.json(
      { error: true, message: "Page not found" },
      { status: 404 }
    );
  }

  // Fetch history entries with pagination
  const [historyErr, historyEntries] = await to(
    prisma.pageHistory.findMany({
      where: { pageId },
      orderBy: { createdAt: "desc" },
      take: limit + 1, // Fetch one extra to check if there are more
      ...(cursor && {
        cursor: { id: cursor },
        skip: 1,
      }),
      select: {
        id: true,
        pageId: true,
        userId: true,
        nodesJson: true,
        settings: true,
        changeType: true,
        description: true,
        createdAt: true,
        user: {
          select: {
            id: true,
            username: true,
            avatarFilename: true,
          },
        },
      },
    })
  );

  if (historyErr || !historyEntries) {
    logger.error("[pages/history GET] Error fetching history:", historyErr);
    return Response.json(
      { error: true, message: "Unable to fetch history" },
      { status: 500 }
    );
  }

  const hasMore = historyEntries.length > limit;
  const entries = hasMore ? historyEntries.slice(0, limit) : historyEntries;
  const nextCursor = hasMore ? entries[entries.length - 1]?.id : undefined;

  // Generate avatar URLs for each entry
  const entriesWithAvatars = await Promise.all(
    entries.map(async (entry) => {
      let avatarUrl: string | null = null;
      
      if (entry.user?.avatarFilename) {
        const [avatarErr, url] = await to(
          minioClient.presignedGetObject(AVATAR_BUCKET, entry.user.avatarFilename, AVATAR_EXPIRES_IN_SECONDS)
        );
        if (!avatarErr && url) {
          avatarUrl = url;
        }
      }
      
      return {
        ...entry,
        createdAt: entry.createdAt.toISOString(),
        user: entry.user ? {
          ...entry.user,
          avatarUrl,
        } : null,
      };
    })
  );

  return Response.json(
    {
      history: entriesWithAvatars,
      nextCursor,
      hasMore,
    },
    { status: 200 }
  );
});
