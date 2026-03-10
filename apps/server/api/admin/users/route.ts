import { withAdminAuth } from "@/lib/admin-middleware";
import { getAvatarUrl } from "@/lib/avatarUrl";
import prisma from "@/lib/prisma";
import { success } from "@/lib/response";

import type { AdminUserListItem, AdminPaginatedResponse } from "@shared/types";

/**
 * GET /api/admin/users?page=1&pageSize=20&search=query
 *
 * Paginated user list with optional search.
 */
export const GET = withAdminAuth(async ({ request }) => {
  const url = new URL(request.url);
  const page = Math.max(1, parseInt(url.searchParams.get("page") ?? "1", 10));
  const pageSize = Math.min(100, Math.max(1, parseInt(url.searchParams.get("pageSize") ?? "20", 10)));
  const search = url.searchParams.get("search")?.trim() || undefined;

  const where = search
    ? {
        OR: [
          { username: { contains: search, mode: "insensitive" as const } },
          { email: { contains: search, mode: "insensitive" as const } },
        ],
      }
    : {};

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      select: {
        id: true,
        username: true,
        email: true,
        avatarFilename: true,
        createdAt: true,
        _count: { select: { projectMemberships: true } },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.user.count({ where }),
  ]);

  // Resolve avatar URLs
  const items: AdminUserListItem[] = await Promise.all(
    users.map(async (u) => ({
      id: u.id,
      username: u.username,
      email: u.email,
      avatarUrl: u.avatarFilename ? await getAvatarUrl(u.avatarFilename) : null,
      createdAt: u.createdAt.toISOString(),
      projectCount: u._count.projectMemberships,
    }))
  );

  const response: AdminPaginatedResponse<AdminUserListItem> = {
    items,
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  };

  return success(response);
});
