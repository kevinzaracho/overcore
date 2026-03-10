import { withAdminAuth } from "@/lib/admin-middleware";
import prisma from "@/lib/prisma";
import { success } from "@/lib/response";

import type { AdminSessionUser } from "@shared/types";

/**
 * GET /api/admin/auth/session
 *
 * Returns the current admin user's info.
 */
export const GET = withAdminAuth(async ({ auth }) => {
  const admin = await prisma.adminUser.findUnique({
    where: { id: auth.adminUserId },
    select: { email: true, username: true },
  });

  if (!admin) {
    return Response.json(
      { error: true, message: "Admin not found" },
      { status: 404 }
    );
  }

  const response: AdminSessionUser = {
    email: admin.email,
    username: admin.username,
  };

  return success(response);
});
