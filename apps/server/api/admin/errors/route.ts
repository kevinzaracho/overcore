import { withAdminAuth } from "@/lib/admin-middleware";
import prisma from "@/lib/prisma";
import { success } from "@/lib/response";

import type { AdminErrorLogItem, AdminPaginatedResponse } from "@shared/types";

/**
 * GET /api/admin/errors?page=1&pageSize=20&source=client&level=error
 *
 * Paginated error logs with optional source and level filters.
 */
export const GET = withAdminAuth(async ({ request }) => {
  const url = new URL(request.url);
  const page = Math.max(1, parseInt(url.searchParams.get("page") ?? "1", 10));
  const pageSize = Math.min(100, Math.max(1, parseInt(url.searchParams.get("pageSize") ?? "20", 10)));
  const source = url.searchParams.get("source") || undefined;
  const level = url.searchParams.get("level") || undefined;

  const where: Record<string, unknown> = {};
  if (source) where.source = source;
  if (level) where.level = level;

  const [errors, total] = await Promise.all([
    prisma.errorLog.findMany({
      where,
      select: {
        id: true,
        message: true,
        stack: true,
        source: true,
        level: true,
        userAgent: true,
        url: true,
        fingerprint: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.errorLog.count({ where }),
  ]);

  const items: AdminErrorLogItem[] = errors.map((e) => ({
    id: e.id,
    message: e.message,
    stack: e.stack,
    source: e.source,
    level: e.level,
    userAgent: e.userAgent,
    url: e.url,
    fingerprint: e.fingerprint,
    createdAt: e.createdAt.toISOString(),
  }));

  const response: AdminPaginatedResponse<AdminErrorLogItem> = {
    items,
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  };

  return success(response);
});
