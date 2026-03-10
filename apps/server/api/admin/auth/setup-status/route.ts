import prisma from "@/lib/prisma";
import { success } from "@/lib/response";

import type { AdminSetupStatusResponse } from "@shared/types";

/**
 * GET /api/admin/auth/setup-status
 *
 * Returns whether any admin account exists in the database.
 * This is the first endpoint the admin app calls to decide
 * whether to show the setup wizard or the login page.
 */
export async function GET() {
  const count = await prisma.adminUser.count();

  const response: AdminSetupStatusResponse = {
    adminExists: count > 0,
  };

  return success(response);
}
