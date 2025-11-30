import { getAuth, isProjectOwner } from "@/lib/auth";
import { MantineThemeOverrideSchema, NewThemeSchema } from "@shared/schemas";
import prisma from "@/lib/prisma";
import { forbidden, notFound, success, unauthorized, validationError } from "@/lib/response";
import { parseBody } from "@/lib/validation";
import { DEFAULT_THEME } from "@mantine/core";

const {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  activeClassName,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  focusClassName,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  other,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  components,
  ...DEFAULT_THEME_SUPPORT
} = DEFAULT_THEME;

export async function POST(request: Request) {
  const auth = await getAuth(request);

  if (!auth.authenticated) {
    return unauthorized();
  }

  const parsed = await parseBody(request, NewThemeSchema);

  if (!parsed.success) {
    return validationError(parsed.error);
  }

  const { projectId, name, json, setAsCurrentTheme } = parsed.data;

  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: { id: true },
  });

  if (!project) {
    return notFound("Project not found");
  }

  const isOwner = await isProjectOwner(auth.userId, projectId);

  if (!isOwner) {
    return forbidden("Only project owners can create themes");
  }

  const themeJson = JSON.stringify(json ?? DEFAULT_THEME_SUPPORT);

  const theme = await prisma.theme.create({
    data: {
      name,
      projectId,
      json: themeJson,
    },
    select: {
      id: true,
      name: true,
    },
  });

  // Si setAsCurrentTheme es true, actualizar el proyecto para usar este tema
  // Siempre actualizamos updatedAt del proyecto
  await prisma.project.update({
    where: { id: projectId },
    data: setAsCurrentTheme ? { currentThemeId: theme.id, updatedAt: new Date() } : { updatedAt: new Date() },
  });

  return success({ ...theme, isCurrentTheme: setAsCurrentTheme }, 201);
}
