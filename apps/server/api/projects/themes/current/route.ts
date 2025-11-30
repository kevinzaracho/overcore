import { getAuth, canEditProject, isMemberOfProject } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { forbidden, notFound, success, unauthorized, validationError } from "@/lib/response";
import { parseBody } from "@/lib/validation";
import { GetCurrentThemeSchema, SetCurrentThemeSchema } from "@shared/schemas";

export async function GET(request: Request) {
  const auth = await getAuth(request);

  if (!auth.authenticated) {
    return unauthorized();
  }

  const { searchParams } = new URL(request.url);
  const parseResult = GetCurrentThemeSchema.safeParse({
    projectId: searchParams.get("projectId"),
  });

  if (!parseResult.success) {
    return validationError(parseResult.error);
  }

  const { projectId } = parseResult.data;

  const isMember = await isMemberOfProject(auth.userId, projectId);

  if (!isMember) {
    return notFound("Project not found");
  }

  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: {
      currentThemeId: true,
      currentTheme: {
        select: {
          id: true,
          name: true,
          json: true,
        },
      },
    },
  });

  if (!project) {
    return notFound("Project not found");
  }

  const response = project.currentTheme
    ? {
        themeId: project.currentTheme.id,
        name: project.currentTheme.name,
        json: typeof project.currentTheme.json === "string" 
          ? JSON.parse(project.currentTheme.json) 
          : project.currentTheme.json,
      }
    : null;

  return success(response);
}

export async function POST(request: Request) {
  const auth = await getAuth(request);

  if (!auth.authenticated) {
    return unauthorized();
  }

  const parsed = await parseBody(request, SetCurrentThemeSchema);

  if (!parsed.success) {
    return validationError(parsed.error);
  }

  const { projectId, themeId } = parsed.data;

  // Check if user can edit the project (owner or editor)
  const canEdit = await canEditProject(auth.userId, projectId);

  if (!canEdit) {
    return forbidden("You don't have permission to change the current theme");
  }

  // If themeId is provided, verify the theme belongs to this project
  if (themeId !== null) {
    const theme = await prisma.theme.findFirst({
      where: {
        id: themeId,
        projectId,
      },
    });

    if (!theme) {
      return notFound("Theme not found in this project");
    }
  }

  // Update the project's current theme
  await prisma.project.update({
    where: { id: projectId },
    data: { currentThemeId: themeId },
  });

  return success({ success: true });
}
