import { withAdminAuth } from "@/lib/admin-middleware";
import prisma from "@/lib/prisma";
import { success } from "@/lib/response";

import type { AdminDashboardStats } from "@shared/types";

/**
 * GET /api/admin/dashboard
 *
 * Returns aggregated platform statistics for the admin dashboard.
 */
export const GET = withAdminAuth(async () => {
  // Run all counts in parallel
  const [
    totalUsers,
    totalProjects,
    totalThemes,
    totalPages,
    activeSessionsCount,
    recentSignupsRaw,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.project.count(),
    prisma.theme.count(),
    prisma.page.count(),
    prisma.session.count({
      where: { expiresAt: { gt: new Date() } },
    }),
    // Get signups per day for the last 30 days
    prisma.$queryRaw<{ date: Date; count: bigint }[]>`
      SELECT DATE("createdAt") as date, COUNT(*)::bigint as count
      FROM "User"
      WHERE "createdAt" >= NOW() - INTERVAL '30 days'
        AND "deletedAt" IS NULL
      GROUP BY DATE("createdAt")
      ORDER BY date ASC
    `,
  ]);

  const recentSignups = recentSignupsRaw.map((row) => ({
    date: row.date.toISOString().split("T")[0]!,
    count: Number(row.count),
  }));

  const stats: AdminDashboardStats = {
    totalUsers,
    totalProjects,
    totalThemes,
    totalPages,
    activeSessionsCount,
    recentSignups,
  };

  return success(stats);
});
