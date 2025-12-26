import { withAuth } from "@/lib/auth-middleware";
import prisma from "@/lib/prisma";
import { to } from "@/lib/to";
import { CreatePreviewSchema, CreatePreviewFromNodesSchema } from "@shared/schemas";
import { isMemberOfProject } from "@/lib/auth";

/**
 * POST /api/preview/create
 * Creates a new preview from an existing page or from provided nodes
 */
export const POST = withAuth(async ({ request, auth }) => {
  const body = await request.json();
  
  // Try parsing as "from nodes" first (more specific)
  const fromNodesParsed = CreatePreviewFromNodesSchema.safeParse(body);
  
  if (fromNodesParsed.success) {
    // Create preview from provided nodes (for unsaved changes)
    const { 
      nodesJson, 
      settings, 
      themeJson, 
      pageName, 
      sourcePageId, 
      sourceProjectId,
      expiresAt, 
      isPublic 
    } = fromNodesParsed.data;

    // If source references provided, verify access
    if (sourceProjectId) {
      const [memberErr, isMember] = await to(
        isMemberOfProject(auth.userId, sourceProjectId)
      );
      
      if (memberErr || !isMember) {
        return Response.json(
          { error: true, message: "Access denied to source project" },
          { status: 403 }
        );
      }
    }

    const [createErr, preview] = await to(
      prisma.pagePreview.create({
        data: {
          nodesJson: JSON.parse(JSON.stringify(nodesJson)),
          settings: settings ? JSON.parse(JSON.stringify(settings)) : null,
          themeJson: themeJson ? JSON.parse(JSON.stringify(themeJson)) : null,
          pageName,
          sourcePageId: sourcePageId ?? null,
          sourceProjectId: sourceProjectId ?? null,
          createdById: auth.userId,
          expiresAt: expiresAt ? new Date(expiresAt) : null,
          isPublic: isPublic ?? true,
        },
        select: {
          id: true,
          pageName: true,
          createdAt: true,
          expiresAt: true,
          isPublic: true,
        },
      })
    );

    if (createErr || !preview) {
      console.error("[preview/create] Error creating preview from nodes:", createErr);
      return Response.json(
        { error: true, message: "Unable to create preview" },
        { status: 500 }
      );
    }

    return Response.json(preview, { status: 201 });
  }

  // Try parsing as "from page" (creates snapshot from existing page)
  const fromPageParsed = CreatePreviewSchema.safeParse(body);

  if (!fromPageParsed.success) {
    return Response.json(
      { error: true, message: "Invalid request data", details: fromPageParsed.error },
      { status: 400 }
    );
  }

  const { pageId, expiresAt, isPublic } = fromPageParsed.data;

  // Get the page with its project and theme
  const [pageErr, page] = await to(
    prisma.page.findUnique({
      where: { id: pageId },
      select: {
        id: true,
        name: true,
        nodesJson: true,
        settings: true,
        projectId: true,
        project: {
          select: {
            currentTheme: {
              select: {
                json: true,
              },
            },
          },
        },
      },
    })
  );

  if (pageErr) {
    console.error("[preview/create] Error fetching page:", pageErr);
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
    console.error("[preview/create] Error checking membership:", memberErr);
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

  // Create the preview snapshot
  const [createErr, preview] = await to(
    prisma.pagePreview.create({
      data: {
        nodesJson: JSON.parse(JSON.stringify(page.nodesJson)),
        settings: page.settings ? JSON.parse(JSON.stringify(page.settings)) : null,
        themeJson: page.project.currentTheme?.json 
          ? JSON.parse(JSON.stringify(page.project.currentTheme.json)) 
          : null,
        pageName: page.name,
        sourcePageId: page.id,
        sourceProjectId: page.projectId,
        createdById: auth.userId,
        expiresAt: expiresAt ? new Date(expiresAt) : null,
        isPublic: isPublic ?? true,
      },
      select: {
        id: true,
        pageName: true,
        createdAt: true,
        expiresAt: true,
        isPublic: true,
      },
    })
  );

  if (createErr || !preview) {
    console.error("[preview/create] Error creating preview:", createErr);
    return Response.json(
      { error: true, message: "Unable to create preview" },
      { status: 500 }
    );
  }

  return Response.json(preview, { status: 201 });
});
