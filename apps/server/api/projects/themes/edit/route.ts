import { getAuth, isMemberOfProject, isProjectOwner } from "@/lib/auth";
import { MantineThemeOverrideSchema, GetThemeSchema, UpdateThemeSchema, DeleteThemeSchema } from "@shared/schemas";
import prisma from "@/lib/prisma";
import { 
  forbidden, 
  noContent, 
  notFound, 
  success, 
  unauthorized, 
  validationError 
} from "@/lib/response";
import { parseBody } from "@/lib/validation";

function normalizeThemeJson(value: unknown) {
  if (typeof value === "string") {
    try {
      return JSON.parse(value);
    } catch {
      return value;
    }
  }

  return value;
}

export async function GET(request: Request) {
  const auth = await getAuth(request);

  if (!auth.authenticated) {
    return unauthorized();
  }

  const { searchParams } = new URL(request.url);
  const parseResult = GetThemeSchema.safeParse({
    themeId: searchParams.get("themeId"),
  });

  if (!parseResult.success) {
    return validationError(parseResult.error);
  }

  const { themeId } = parseResult.data;

  const theme = await prisma.theme.findUnique({
    where: { id: themeId },
    select: {
      id: true,
      name: true,
      projectId: true,
      json: true,
      updatedAt: true,
      createdAt: true,
    },
  });

  if (!theme) {
    return notFound("Theme not found");
  }

  // Check if user is member of the project
  const isMember = await isMemberOfProject(auth.userId, theme.projectId);

  if (!isMember) {
    return notFound("Theme not found");
  }

  return success({
    name: theme.name,
    json: normalizeThemeJson(theme.json),
  });
}

export async function PUT(request: Request) {
  const auth = await getAuth(request);

  if (!auth.authenticated) {
    return unauthorized();
  }

  const parsed = await parseBody(request, UpdateThemeSchema);

  if (!parsed.success) {
    return validationError(parsed.error);
  }

  const { themeId, name, json } = parsed.data;

  const theme = await prisma.theme.findUnique({
    where: { id: themeId },
    select: {
      id: true,
      projectId: true,
    },
  });

  if (!theme) {
    return notFound("Theme not found");
  }

  const isOwner = await isProjectOwner(auth.userId, theme.projectId);

  if (!isOwner) {
    return forbidden("Only project owners can update themes");
  }

  const data: { name?: string; json?: string } = {};

  if (typeof name === "string") {
    data.name = name;
  }

  if (json !== undefined) {
    data.json = JSON.stringify(json);
  }

  const updatedTheme = await prisma.theme.update({
    where: { id: themeId },
    data,
    select: {
      id: true,
      name: true,
      projectId: true,
    },
  });

  // Touch the project to update its updatedAt
  await prisma.project.update({
    where: { id: updatedTheme.projectId },
    data: { updatedAt: new Date() },
  });

  return success({ id: updatedTheme.id, name: updatedTheme.name });
}

export async function DELETE(request: Request) {
  const auth = await getAuth(request);

  if (!auth.authenticated) {
    return unauthorized();
  }

  const parsed = await parseBody(request, DeleteThemeSchema);

  if (!parsed.success) {
    return validationError(parsed.error);
  }

  const { themeId } = parsed.data;

  const theme = await prisma.theme.findUnique({
    where: { id: themeId },
    select: {
      id: true,
      projectId: true,
    },
  });

  if (!theme) {
    return notFound("Theme not found");
  }

  const isOwner = await isProjectOwner(auth.userId, theme.projectId);

  if (!isOwner) {
    return forbidden("Only project owners can delete themes");
  }

  await prisma.theme.delete({
    where: { id: themeId },
  });

  // Touch the project to update its updatedAt
  await prisma.project.update({
    where: { id: theme.projectId },
    data: { updatedAt: new Date() },
  });

  return noContent();
}
