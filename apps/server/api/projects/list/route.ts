import { getAuth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { success, unauthorized } from "@/lib/response";

export async function GET(request: Request) {
  const auth = await getAuth(request);

  if (!auth.authenticated) {
    return unauthorized();
  }

  const projectsWithMembership = await prisma.project.findMany({
    where: {
      members: {
        some: {
          userId: auth.userId,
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
        },
        select: {
          role: true,
        },
      },
    },
    orderBy: {
      updatedAt: "desc",
    },
  });

  const projects = projectsWithMembership.map((project) => ({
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

  return success(projects);
}
