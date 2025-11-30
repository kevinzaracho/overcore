import { getAuth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { minioClient } from "../../../lib/minioClient";
import { success, notFound, unauthorized } from "../../../lib/response";

export async function GET(request: Request) {
  const auth = await getAuth(request);

  if (!auth.authenticated) {
    return unauthorized("User not found");
  }

  const user = await prisma.user.findUnique({
    where: { id: auth.userId },
    select: {
      email: true,
      username: true,
      avatarFilename: true,
    },
  });

  if (!user) {
    return notFound("User not found");
  }

  const expiresIn = 60 * 60 * 24 * 7; // 7 days

  const avatarUrl = user.avatarFilename
    ? await minioClient.presignedGetObject("avatar", user.avatarFilename, expiresIn)
    : null;

  return success({
    email: user.email,
    username: user.username,
    ...(avatarUrl ? { avatarUrl } : {}),
  });
}
