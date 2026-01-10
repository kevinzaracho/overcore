import { logger } from "@/lib/logger";
import { COOKIE_NAMES } from "@/lib/cookieConfig";
import { minioClient } from "../../../../lib/minioClient";
import { parseCookies } from "../../../../lib/parseCookies";
import prisma from "../../../../lib/prisma";
import { to } from "@/lib/to";
import type { EasySignInUnavailableReason } from "@shared/types";

export async function GET(request: Request) {
  const responseWithCookies = parseCookies(request);
  const cookieEasySignIn = responseWithCookies.get(COOKIE_NAMES.easySignIn)?.value;

  if (!cookieEasySignIn) {
    return Response.json({ easySignInAvailable: false, reason: "no_token" as EasySignInUnavailableReason }, { status: 200 });
  }

  const [tokenErr, existingEasySignIn] = await to(
    prisma.easySignIn.findUnique({
      where: { token: cookieEasySignIn },
      select: {
        emails: true,
        expiresAt: true,
        ua: true,
      },
    })
  );

  if (tokenErr) {
    logger.error("[check/easysignin] Error fetching token:", tokenErr);
    return Response.json({ easySignInAvailable: false, reason: "error" as EasySignInUnavailableReason }, { status: 200 });
  }

  if (!existingEasySignIn || existingEasySignIn.expiresAt < new Date()) {
    return Response.json({ easySignInAvailable: false, reason: "token_expired" as EasySignInUnavailableReason }, { status: 200 });
  }

  const [usersErr, users] = await to(
    prisma.user.findMany({
      where: { email: { in: existingEasySignIn.emails } },
      select: {
        avatarFilename: true,
        email: true,
        username: true,
      },
    })
  );

  if (usersErr) {
    logger.error("[check/easysignin] Error fetching users:", usersErr);
    return Response.json({ easySignInAvailable: false, reason: "error" as EasySignInUnavailableReason }, { status: 200 });
  }

  if (!users || users.length === 0) {
    return Response.json({ easySignInAvailable: false, reason: "user_deleted" as EasySignInUnavailableReason }, { status: 200 });
  }

  const expiresIn = 60 * 60 * 24 * 7; // 7 days

  const usersWithUA = await Promise.all(
    users.map(async (user) => {
      let avatarUrl: string | undefined;

      if (user.avatarFilename) {
        const [avatarErr, url] = await to(
          minioClient.presignedGetObject("avatar", user.avatarFilename, expiresIn)
        );
        if (!avatarErr && url) {
          avatarUrl = url;
        }
      }

      return {
        username: user.username,
        ...(avatarUrl ? { avatarUrl } : {}),
      };
    })
  );

  return Response.json(
    { easySignInAvailable: true, users: usersWithUA },
    { status: 200 }
  );
}
