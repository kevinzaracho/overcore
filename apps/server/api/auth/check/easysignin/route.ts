import { COOKIE_NAMES } from "@/lib/cookieConfig";
import { minioClient } from "../../../../lib/minioClient";
import { parseCookies } from "../../../../lib/parseCookies";
import prisma from "../../../../lib/prisma";

export async function GET(request: Request) {
  const responseWithCookies = parseCookies(request);

  const cookieEasySignIn = responseWithCookies.get(COOKIE_NAMES.easySignIn)?.value;

  if (!cookieEasySignIn) {
    return new Response(JSON.stringify({ easySignInAvailable: false }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  }

  const existingEasySignIn = await prisma.easySignIn.findUnique({
    where: { token: cookieEasySignIn },
    select: {
      emails: true,
      expiresAt: true,
      ua: true,
    },
  });

  if (!existingEasySignIn || existingEasySignIn.expiresAt < new Date()) {
    return new Response(JSON.stringify({ easySignInAvailable: false }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  }

  const users = await prisma.user.findMany({
    where: { email: { in: existingEasySignIn.emails } },
    select: {
      avatarFilename: true,
      email: true,
      username: true,
    },
  });

  if (users.length === 0) {
    return new Response(JSON.stringify({ easySignInAvailable: false }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  }

  const expiresIn = 60 * 60 * 24 * 7; // 7 days

  const usersWithUA = await Promise.all(
    users.map(async (user) => {
      let avatarUrl: string | undefined;

      if (user.avatarFilename) {
        avatarUrl = await minioClient.presignedGetObject("avatar", user.avatarFilename, expiresIn);
      }

      return {
        username: user.username,
        ...(avatarUrl ? { avatarUrl } : {}),
      };
    })
  );

  const toReturn = { easySignInAvailable: true, users: usersWithUA };

  return new Response(JSON.stringify(toReturn), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
}
