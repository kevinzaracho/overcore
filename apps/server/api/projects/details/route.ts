import { logger } from "@/lib/logger";
import { isMemberOfProject } from "@/lib/auth";
import { withAuth } from "@/lib/auth-middleware";
import { minioClient } from "@/lib/minioClient";
import prisma from "@/lib/prisma";
import { to } from "@/lib/to";
import { ViewProjectSchema } from "@shared/schemas";

const AVATAR_BUCKET = "avatar";
const AVATAR_EXPIRES_IN_SECONDS = 60 * 60 * 24 * 7; // 7 days

export const GET = withAuth(async ({ request, auth }) => {
  const { searchParams } = new URL(request.url);
  const parseResult = ViewProjectSchema.safeParse({
    projectId: searchParams.get("projectId"),
  });

  if (!parseResult.success) {
    return Response.json(
      { error: true, message: "Invalid request data", details: parseResult.error },
      { status: 400 }
    );
  }

  const { projectId } = parseResult.data;

  // Check membership first
  const [memberErr, isMember] = await to(isMemberOfProject(auth.userId, projectId));

  if (memberErr) {
    logger.error("[projects/details] Error checking membership:", memberErr);
    return Response.json(
      { error: true, message: "Unable to verify access" },
      { status: 500 }
    );
  }

  if (!isMember) {
    return Response.json(
      { error: true, message: "Project not found" },
      { status: 404 }
    );
  }

  const [projectErr, project] = await to(
    prisma.project.findUnique({
      where: { id: projectId },
      select: {
        id: true,
        name: true,
        currentThemeId: true,
        currentTheme: {
          select: {
            id: true,
            name: true,
          },
        },
        members: {
          where: {
            deletedAt: null,
          },
          select: {
            role: true,
            userId: true,
            user: {
              select: {
                username: true,
                avatarFilename: true,
              },
            },
          },
        },
      },
    })
  );

  if (projectErr) {
    logger.error("[projects/details] Error fetching project:", projectErr);
    return Response.json(
      { error: true, message: "Unable to fetch project" },
      { status: 500 }
    );
  }

  if (!project) {
    return Response.json(
      { error: true, message: "Project not found" },
      { status: 404 }
    );
  }

  const yourMembership = project.members.find((member) => member.userId === auth.userId);
  const otherMembers = await Promise.all(
    project.members
      .filter((member) => member.userId !== auth.userId)
      .map(async (member) => {
        const avatarFilename = member.user.avatarFilename;
        let avatarUrl: string | null = null;

        if (avatarFilename) {
          const [avatarErr, url] = await to(
            minioClient.presignedGetObject(AVATAR_BUCKET, avatarFilename, AVATAR_EXPIRES_IN_SECONDS)
          );
          if (!avatarErr && url) {
            avatarUrl = url;
          }
        }

        return {
          username: member.user.username,
          role: member.role,
          ...(avatarUrl ? { avatarUrl } : {}),
        };
      }),
  );

  const response = {
    projectId: project.id,
    name: project.name,
    yourRole: yourMembership?.role ?? "",
    members: otherMembers,
    currentTheme: project.currentTheme
      ? {
          id: project.currentTheme.id,
          name: project.currentTheme.name,
        }
      : null,
  };

  return Response.json(response, { status: 200 });
});
