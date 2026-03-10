import { withAdminAuth } from "@/lib/admin-middleware";
import { getAvatarUrl } from "@/lib/avatarUrl";
import prisma from "@/lib/prisma";
import { success } from "@/lib/response";

import type { AdminProjectDetail } from "@shared/types";

/**
 * GET /api/admin/projects/:projectId
 *
 * Detailed project info including members, themes, and pages.
 */
export const GET = withAdminAuth(async ({ params }) => {
  const projectId = params?.projectId;

  if (!projectId) {
    return Response.json(
      { error: true, message: "Project ID is required" },
      { status: 400 }
    );
  }

  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: {
      id: true,
      name: true,
      createdAt: true,
      updatedAt: true,
      members: {
        select: {
          role: true,
          user: {
            select: { username: true, email: true, avatarFilename: true },
          },
        },
      },
      themes: {
        select: { id: true, name: true, updatedAt: true },
        orderBy: { updatedAt: "desc" },
      },
      pages: {
        select: { id: true, name: true, updatedAt: true },
        orderBy: { updatedAt: "desc" },
      },
    },
  });

  if (!project) {
    return Response.json(
      { error: true, message: "Project not found" },
      { status: 404 }
    );
  }

  const members = await Promise.all(
    project.members.map(async (m) => ({
      username: m.user.username,
      email: m.user.email,
      role: m.role,
      avatarUrl: m.user.avatarFilename ? await getAvatarUrl(m.user.avatarFilename) : null,
    }))
  );

  const detail: AdminProjectDetail = {
    id: project.id,
    name: project.name,
    createdAt: project.createdAt.toISOString(),
    updatedAt: project.updatedAt.toISOString(),
    members,
    themes: project.themes.map((t) => ({
      id: t.id,
      name: t.name,
      updatedAt: t.updatedAt.toISOString(),
    })),
    pages: project.pages.map((p) => ({
      id: p.id,
      name: p.name,
      updatedAt: p.updatedAt.toISOString(),
    })),
  };

  return success(detail);
});
