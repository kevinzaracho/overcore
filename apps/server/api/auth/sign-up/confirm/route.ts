import { buildSessionCookie } from "@/lib/cookieConfig";
import { ZodError } from "zod";
import z from "zod";
import { SESSION_DURATION_MS, getExpirationDate } from "@shared/constants";
import prisma from "../../../../lib/prisma";
import { to } from "../../../../lib/to";
import { withCookieResponse } from "../../../../lib/withCookiesResponse";
import { ConfirmSignUpSchema } from "@shared/schemas";
import type { ConfirmSignUpData } from "@shared/schemas";

export async function POST(request: Request) {
  const { searchParams } = new URL(request.url);

  const [parseErr, parsedData] = await to(
    ConfirmSignUpSchema.parseAsync({
      email: searchParams.get("email"),
      code: searchParams.get("code"),
    } as ConfirmSignUpData)
  );

  if (parseErr || !parsedData) {
    if (parseErr instanceof ZodError) {
      return Response.json(
        {
          error: true,
          message: "Error parsing confirmation data",
          details: z.treeifyError(parseErr as ZodError<ConfirmSignUpData>),
        },
        { status: 400 }
      );
    }

    return Response.json(
      {
        error: true,
        message: parseErr?.message ?? "Invalid confirmation data",
      },
      { status: 400 }
    );
  }

  const [userErr, user] = await to(
    prisma.user.findUnique({
      where: {
        email: parsedData.email,
      },
      select: {
        email: true,
        id: true,
      },
    })
  );

  if (userErr) {
    return Response.json({ error: true, message: "Error fetching user" }, { status: 500 });
  }

  if (!user) {
    return Response.json({ error: true, message: "User not found" }, { status: 404 });
  }

  const [registeredCodeErr, registeredCode] = await to(
    prisma.registeredCode.findFirst({
      where: {
        email: parsedData.email,
        code: parsedData.code,
      },
    })
  );

  if (registeredCodeErr || !registeredCode) {
    return Response.json(
      {
        error: true,
        message: "Invalid code",
      },
      { status: registeredCodeErr ? 500 : 400 }
    );
  }

  if (new Date() > registeredCode.expiresAt) {
    return Response.json({ error: true, message: "Code expired" }, { status: 400 });
  }

  const [deleteErr] = await to(
    prisma.registeredCode.delete({
      where: {
        email: parsedData.email,
      },
    })
  );

  if (deleteErr) {
    return Response.json(
      {
        error: true,
        message: deleteErr.message ?? "Error deleting registered code",
      },
      { status: 500 }
    );
  }

  const sessionToken = crypto.randomUUID();

  const expires = getExpirationDate(SESSION_DURATION_MS);

  const userAgent = request.headers.get("user-agent") || null;

  const [sessionError, session] = await to(
    prisma.session.create({
      data: {
        token: sessionToken,
        userId: user.id,
        expiresAt: expires,
        userAgent,
      },
      select: {
        token: true,
      },
    })
  );

  if (sessionError || !session) {
    return Response.json({ error: "Unable to create session" }, { status: 500 });
  }

  const response = withCookieResponse({ success: true });

  response.cookies.set(buildSessionCookie(session.token, expires));

  return response.finalize();
}
