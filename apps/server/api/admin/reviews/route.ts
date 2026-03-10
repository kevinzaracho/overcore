import { withAdminAuth } from "@/lib/admin-middleware";
import prisma from "@/lib/prisma";
import { success } from "@/lib/response";

import type { AdminReviewItem, AdminPaginatedResponse } from "@shared/types";

/**
 * GET /api/admin/reviews?page=1&pageSize=20
 *
 * Paginated experience reviews.
 */
export const GET = withAdminAuth(async ({ request }) => {
  const url = new URL(request.url);
  const page = Math.max(1, parseInt(url.searchParams.get("page") ?? "1", 10));
  const pageSize = Math.min(100, Math.max(1, parseInt(url.searchParams.get("pageSize") ?? "20", 10)));

  const [reviews, total] = await Promise.all([
    prisma.experienceReview.findMany({
      select: {
        id: true,
        rating: true,
        comment: true,
        userId: true,
        userAgent: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.experienceReview.count(),
  ]);

  const items: AdminReviewItem[] = reviews.map((r) => ({
    id: r.id,
    rating: r.rating,
    comment: r.comment,
    userId: r.userId,
    userAgent: r.userAgent,
    createdAt: r.createdAt.toISOString(),
  }));

  const response: AdminPaginatedResponse<AdminReviewItem> = {
    items,
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  };

  return success(response);
});
