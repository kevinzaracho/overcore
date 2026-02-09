import { logger } from "@/lib/logger";
import { getAuth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { getAvatarUrl } from "@/lib/avatarUrl";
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

  const avatarUrl = user.avatarFilename
    ? await getAvatarUrl(user.avatarFilename)
    : null;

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
