import { getAuth } from "@/lib/auth";
import { notFound, success, unauthorized, validationError } from "@/lib/response";
import { parseBody } from "@/lib/validation";
import { RemoveEasySignInSchema } from "@shared/schemas";
import prisma from "../../../../lib/prisma";

export async function POST(request: Request) {
  const auth = await getAuth(request);

  if (!auth.authenticated) {
    return unauthorized();
  }

  const user = await prisma.user.findUnique({
    where: { id: auth.userId },
    select: { email: true },
  });

  if (!user) {
    return notFound("User not found");
  }

  const parsed = await parseBody(request, RemoveEasySignInSchema);

  if (!parsed.success) {
    return validationError(parsed.error);
  }

  const { tokenId } = parsed.data;

  const savedEasySignIn = await prisma.easySignIn.findUnique({
    where: { id: tokenId },
  });

  if (!savedEasySignIn || !savedEasySignIn.emails.includes(user.email)) {
    return notFound("Easy Sign-In token not found");
  }

  // update easy sign-in to remove user's email
  const updatedEmails = savedEasySignIn.emails.filter((email) => email !== user.email);

  await prisma.easySignIn.update({
    where: { id: tokenId },
    data: { emails: updatedEmails },
  });

  return success({ success: true });
}
