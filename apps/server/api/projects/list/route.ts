import { logger } from "@/lib/logger";
import { withAuth } from "@/lib/auth-middleware";
import prisma from "@/lib/prisma";
import { to } from "@/lib/to";

export const GET = withAuth(async ({ auth }) => {
  const [projectsErr, projectsWithMembership] = await to(
    prisma.project.findMany({
      where: {
        members: {
          some: {
            userId: auth.userId,
            deletedAt: null,
          },
        },
      },
      select: {
        id: true,
        name: true,
        updatedAt: true,
        currentThemeId: true,
        currentTheme: {
          select: {
            id: true,
            name: true,
          },
        },
        members: {
          where: {
            userId: auth.userId,
            deletedAt: null,
          },
          select: {
            role: true,
          },
        },
      },
      orderBy: {
        updatedAt: "desc",
      },
    })
  );

  if (projectsErr) {
    logger.error("[projects/list] Error fetching projects:", projectsErr);
    return Response.json(
      { error: true, message: "Unable to fetch projects" },
      { status: 500 }
    );
  }

  const projects = (projectsWithMembership ?? []).map((project) => ({
    id: project.id,
    name: project.name,
    yourRole: project.members[0]?.role ?? "",
    updatedAt: project.updatedAt.toISOString(),
    currentTheme: project.currentTheme
      ? {
          id: project.currentTheme.id,
          name: project.currentTheme.name,
        }
      : null,
  }));

  return Response.json(projects, { status: 200 });
});
