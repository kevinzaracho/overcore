import { withAdminAuth } from "@/lib/admin-middleware";
import { getAvatarUrl } from "@/lib/avatarUrl";
import prisma from "@/lib/prisma";
import { success } from "@/lib/response";

import type { AdminUserDetail } from "@shared/types";

/**
 * GET /api/admin/users/:userId
 *
 * Detailed user info including projects and session count.
 */
export const GET = withAdminAuth(async ({ params }) => {
  const userId = params?.userId;

  if (!userId) {
    return Response.json(
      { error: true, message: "User ID is required" },
      { status: 400 }
    );
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      username: true,
      email: true,
      avatarFilename: true,
      locale: true,
      createdAt: true,
      updatedAt: true,
      projectMemberships: {
        select: {
          role: true,
          project: {
            select: { id: true, name: true, createdAt: true },
          },
        },
      },
      _count: { select: { sessions: true } },
    },
  });

  if (!user) {
    return Response.json(
      { error: true, message: "User not found" },
      { status: 404 }
    );
  }

  const avatarUrl = user.avatarFilename ? await getAvatarUrl(user.avatarFilename) : null;

  const detail: AdminUserDetail = {
    id: user.id,
    username: user.username,
    email: user.email,
    avatarUrl,
    locale: user.locale,
    createdAt: user.createdAt.toISOString(),
    updatedAt: user.updatedAt.toISOString(),
    projects: user.projectMemberships.map((m) => ({
      id: m.project.id,
      name: m.project.name,
      role: m.role,
      createdAt: m.project.createdAt.toISOString(),
    })),
    sessionCount: user._count.sessions,
  };

  return success(detail);
});
