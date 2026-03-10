import { withAdminAuth } from "@/lib/admin-middleware";
import prisma from "@/lib/prisma";
import { success } from "@/lib/response";

import type { AdminSessionListItem, AdminPaginatedResponse } from "@shared/types";

/**
 * GET /api/admin/sessions?page=1&pageSize=20
 *
 * Active user sessions (not admin sessions).
 */
export const GET = withAdminAuth(async ({ request }) => {
  const url = new URL(request.url);
  const page = Math.max(1, parseInt(url.searchParams.get("page") ?? "1", 10));
  const pageSize = Math.min(100, Math.max(1, parseInt(url.searchParams.get("pageSize") ?? "20", 10)));

  const where = { expiresAt: { gt: new Date() } };

  const [sessions, total] = await Promise.all([
    prisma.session.findMany({
      where,
      select: {
        id: true,
        userAgent: true,
        createdAt: true,
        expiresAt: true,
        user: {
          select: { username: true, email: true },
        },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.session.count({ where }),
  ]);

  const items: AdminSessionListItem[] = sessions.map((s) => ({
    id: s.id,
    username: s.user.username,
    email: s.user.email,
    userAgent: s.userAgent,
    createdAt: s.createdAt.toISOString(),
    expiresAt: s.expiresAt.toISOString(),
  }));

  const response: AdminPaginatedResponse<AdminSessionListItem> = {
    items,
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  };

  return success(response);
});
