import { logger } from "@/lib/logger";
import { getAuth } from "@/lib/auth";
import { parseBody } from "@/lib/validation";
import { to } from "@/lib/to";
import { RemoveEasySignInSchema } from "@shared/schemas";
import prisma from "../../../../lib/prisma";

export async function POST(request: Request) {
  const auth = await getAuth(request);

  if (!auth.authenticated) {
    return Response.json(
      { error: true, message: "Not authenticated" },
      { status: 401 }
    );
  }

  const [userErr, user] = await to(
    prisma.user.findUnique({
      where: { id: auth.userId },
      select: { email: true },
    })
  );

  if (userErr) {
    logger.error("[easysignin/delete] Error fetching user:", userErr);
    return Response.json(
      { error: true, message: "Unable to fetch user data" },
      { status: 500 }
    );
  }

  if (!user) {
    return Response.json(
      { error: true, message: "User not found" },
      { status: 404 }
    );
  }

  const parsed = await parseBody(request, RemoveEasySignInSchema);

  if (!parsed.success) {
    return Response.json(
      { error: true, message: "Invalid request data", details: parsed.error },
      { status: 400 }
    );
  }

  const { tokenId } = parsed.data;

  const [tokenErr, savedEasySignIn] = await to(
    prisma.easySignIn.findUnique({
      where: { id: tokenId },
    })
  );

  if (tokenErr) {
    logger.error("[easysignin/delete] Error fetching token:", tokenErr);
    return Response.json(
      { error: true, message: "Unable to fetch token" },
      { status: 500 }
    );
  }

  if (!savedEasySignIn || !savedEasySignIn.emails.includes(user.email)) {
    return Response.json(
      { error: true, message: "Easy Sign-In token not found" },
      { status: 404 }
    );
  }

  // Update easy sign-in to remove user's email
  const updatedEmails = savedEasySignIn.emails.filter((email) => email !== user.email);

  const [updateErr] = await to(
    prisma.easySignIn.update({
      where: { id: tokenId },
      data: { emails: updatedEmails },
    })
  );

  if (updateErr) {
    logger.error("[easysignin/delete] Error updating token:", updateErr);
    return Response.json(
      { error: true, message: "Unable to remove easy sign-in" },
      { status: 500 }
    );
  }

  return Response.json({ success: true }, { status: 200 });
}
