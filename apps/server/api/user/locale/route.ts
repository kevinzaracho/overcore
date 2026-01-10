import { getAuth } from "@/lib/auth";
import { logger } from "@/lib/logger";
import prisma from "../../../lib/prisma";
import { to } from "@/lib/to";
import { z } from "zod";

const updateLocaleSchema = z.object({
  locale: z.enum(["en", "es"]),
});

export async function PUT(request: Request) {
  const auth = await getAuth(request);

  if (!auth.authenticated) {
    return Response.json(
      { error: true, message: "Not authenticated" },
      { status: 401 }
    );
  }

  const [bodyErr, body] = await to(request.json());

  if (bodyErr || !body) {
    return Response.json(
      { error: true, message: "Invalid request body" },
      { status: 400 }
    );
  }

  const parseResult = updateLocaleSchema.safeParse(body);

  if (!parseResult.success) {
    return Response.json(
      { error: true, message: "Invalid locale value. Must be 'en' or 'es'" },
      { status: 400 }
    );
  }

  const { locale } = parseResult.data;

  const [updateErr] = await to(
    prisma.user.update({
      where: { id: auth.userId },
      data: { locale },
    })
  );

  if (updateErr) {
    logger.error("[locale] Error updating user locale:", updateErr);
    return Response.json(
      { error: true, message: "Unable to update locale" },
      { status: 500 }
    );
  }

  return Response.json({ success: true, locale });
}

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
      select: { locale: true },
    })
  );

  if (userErr) {
    logger.error("[locale] Error fetching user locale:", userErr);
    return Response.json(
      { error: true, message: "Unable to fetch locale" },
      { status: 500 }
    );
  }

  if (!user) {
    return Response.json(
      { error: true, message: "User not found" },
      { status: 404 }
    );
  }

  return Response.json({ locale: user.locale });
}
