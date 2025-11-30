import { buildSessionRemoval, COOKIE_NAMES } from "@/lib/cookieConfig";
import { parseCookies } from "../../../lib/parseCookies";
import prisma from "../../../lib/prisma";
import { withCookieResponse } from "../../../lib/withCookiesResponse";

export async function POST(request: Request) {
  const cookies = parseCookies(request);

  const session = cookies.get(COOKIE_NAMES.session);

  if (!session) {
    return Response.json({ error: "Not signed in" });
  }

  const respondAndClear = (body: unknown, init?: ResponseInit) => {
    const response = withCookieResponse(body, init);

    response.cookies.delete(buildSessionRemoval());

    return response.finalize();
  };

  try {
    await prisma.session.delete({
      where: { token: session.value },
    });
    return respondAndClear({ success: true });
  } catch (error) {
    return respondAndClear({ error: String(error) });
  }
}
