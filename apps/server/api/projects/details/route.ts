import { getAuth, isMemberOfProject } from "@/lib/auth";
import { minioClient } from "@/lib/minioClient";
import prisma from "@/lib/prisma";
import { notFound, success, unauthorized, validationError } from "@/lib/response";
import { ViewProjectSchema } from "@shared/schemas";

const AVATAR_BUCKET = "avatar";
const AVATAR_EXPIRES_IN_SECONDS = 60 * 60 * 24 * 7; // 7 days

export async function GET(request: Request) {
  const auth = await getAuth(request);

  if (!auth.authenticated) {
    return unauthorized();
  }

  const { searchParams } = new URL(request.url);
  const parseResult = ViewProjectSchema.safeParse({
    projectId: searchParams.get("projectId"),
  });

  if (!parseResult.success) {
    return validationError(parseResult.error);
  }

  const { projectId } = parseResult.data;

  // Check membership first
  const isMember = await isMemberOfProject(auth.userId, projectId);

  if (!isMember) {
    return notFound("Project not found");
  }

  const project = await prisma.project.findUnique({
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
  });

  if (!project) {
    return notFound("Project not found");
  }

  const yourMembership = project.members.find((member) => member.userId === auth.userId);
  const otherMembers = await Promise.all(
    project.members
      .filter((member) => member.userId !== auth.userId)
      .map(async (member) => {
        const avatarFilename = member.user.avatarFilename;
        const avatarUrl = avatarFilename
          ? await minioClient.presignedGetObject(AVATAR_BUCKET, avatarFilename, AVATAR_EXPIRES_IN_SECONDS)
          : null;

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

  return success(response);
}
