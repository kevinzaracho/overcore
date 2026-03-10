import { logger } from "@/lib/logger";
import { z, ZodError } from "zod";
import { withAdminAuth } from "@/lib/admin-middleware";
import { hashPassword, verifyPassword } from "@/lib/password";
import prisma from "@/lib/prisma";
import { to } from "@/lib/to";
import { success } from "@/lib/response";
import { AdminChangePasswordSchema } from "@shared/schemas";

import type { AdminChangePasswordData } from "@shared/schemas";

/**
 * POST /api/admin/auth/change-password
 *
 * Change admin password (requires current password).
 */
export const POST = withAdminAuth(async ({ request, auth }) => {
  const [bodyErr, rawBody] = await to(request.json() as Promise<AdminChangePasswordData>);

  if (bodyErr || !rawBody) {
    return Response.json(
      { error: true, message: "Invalid request body" },
      { status: 400 }
    );
  }

  const [parseErr, data] = await to(AdminChangePasswordSchema.parseAsync(rawBody));

  if (parseErr || !data) {
    if (parseErr instanceof ZodError) {
      return Response.json(z.treeifyError(parseErr as ZodError<AdminChangePasswordData>), { status: 400 });
    }
    return Response.json(
      { error: true, message: "Invalid data" },
      { status: 400 }
    );
  }

  // Get current admin
  const [adminErr, admin] = await to(
    prisma.adminUser.findUnique({
      where: { id: auth.adminUserId },
      select: { password: true },
    })
  );

  if (adminErr || !admin) {
    logger.error("[admin-change-password] Error fetching admin:", adminErr);
    return Response.json(
      { error: true, message: "Unable to process request" },
      { status: 500 }
    );
  }

  // Verify current password
  const [verifyErr, passwordValid] = await to(
    verifyPassword(data.currentPassword, admin.password)
  );

  if (verifyErr) {
    logger.error("[admin-change-password] Error verifying password:", verifyErr);
    return Response.json(
      { error: true, message: "Unable to process request" },
      { status: 500 }
    );
  }

  if (!passwordValid) {
    return Response.json(
      { error: true, message: "Current password is incorrect" },
      { status: 400 }
    );
  }

  // Hash and update
  const hashedPassword = await hashPassword(data.newPassword);

  const [updateErr] = await to(
    prisma.adminUser.update({
      where: { id: auth.adminUserId },
      data: { password: hashedPassword },
    })
  );

  if (updateErr) {
    logger.error("[admin-change-password] Error updating password:", updateErr);
    return Response.json(
      { error: true, message: "Unable to update password" },
      { status: 500 }
    );
  }

  return success({ success: true, message: "Password updated successfully" });
});
