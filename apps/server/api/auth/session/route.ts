import { logger } from "@/lib/logger";
import { getAuth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { minioClient } from "../../../lib/minioClient";
import { to } from "@/lib/to";

export async function GET(request: Request) {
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
      select: {
        email: true,
        username: true,
        avatarFilename: true,
        locale: true,
      },
    })
  );

  if (userErr) {
    logger.error("[session] Error fetching user:", userErr);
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

  const expiresIn = 60 * 60 * 24 * 7; // 7 days

  let avatarUrl: string | null = null;
  if (user.avatarFilename) {
    const [avatarErr, url] = await to(
      minioClient.presignedGetObject("avatar", user.avatarFilename, expiresIn)
    );
    if (avatarErr) {
      logger.error("[session] Error getting avatar URL:", avatarErr);
    } else {
      avatarUrl = url;
    }
  }

  return Response.json(
    {
      email: user.email,
      username: user.username,
      locale: user.locale,
      ...(avatarUrl ? { avatarUrl } : {}),
    },
    { status: 200 }
  );
}
