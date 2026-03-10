import { withAdminAuth } from "@/lib/admin-middleware";
import prisma from "@/lib/prisma";
import { success } from "@/lib/response";

import type { AdminProjectListItem, AdminPaginatedResponse } from "@shared/types";

/**
 * GET /api/admin/projects?page=1&pageSize=20&search=query
 *
 * Paginated project list with optional search.
 */
export const GET = withAdminAuth(async ({ request }) => {
  const url = new URL(request.url);
  const page = Math.max(1, parseInt(url.searchParams.get("page") ?? "1", 10));
  const pageSize = Math.min(100, Math.max(1, parseInt(url.searchParams.get("pageSize") ?? "20", 10)));
  const search = url.searchParams.get("search")?.trim() || undefined;

  const where = search
    ? { name: { contains: search, mode: "insensitive" as const } }
    : {};

  const [projects, total] = await Promise.all([
    prisma.project.findMany({
      where,
      select: {
        id: true,
        name: true,
        createdAt: true,
        updatedAt: true,
        members: {
          where: { role: "owner" },
          select: { user: { select: { username: true } } },
          take: 1,
        },
        _count: {
          select: { members: true, themes: true, pages: true },
        },
      },
      orderBy: { updatedAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.project.count({ where }),
  ]);

  const items: AdminProjectListItem[] = projects.map((p) => ({
    id: p.id,
    name: p.name,
    ownerUsername: p.members[0]?.user.username ?? "—",
    memberCount: p._count.members,
    themeCount: p._count.themes,
    pageCount: p._count.pages,
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
  }));

  const response: AdminPaginatedResponse<AdminProjectListItem> = {
    items,
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  };

  return success(response);
});
