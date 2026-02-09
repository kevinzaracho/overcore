import { logger } from "@/lib/logger";
import { withAuth } from "@/lib/auth-middleware";
import { cacheProjectRole } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { to } from "@/lib/to";
import { ProjectRole } from "@shared/roles";
import { parseBody } from "@/lib/validation";
import { NewProjectSchema } from "@shared/schemas";

export const POST = withAuth(async ({ request, auth }) => {
  const parsed = await parseBody(request, NewProjectSchema);

  if (!parsed.success) {
    return Response.json(
      { error: true, message: "Invalid request data", details: parsed.error },
      { status: 400 }
    );
  }

  const [projectErr, project] = await to(
    prisma.project.create({
      data: {
        name: parsed.data.name,
        members: {
          create: {
            userId: auth.userId,
            role: ProjectRole.OWNER,
          },
        },
      },
      select: {
        id: true,
        name: true,
      },
    })
  );

  if (projectErr || !project) {
    logger.error("[projects/new] Error creating project:", projectErr);
    return Response.json(
      { error: true, message: "Failed to create project" },
      { status: 500 }
    );
  }

  // Cache the new membership role in Redis
  await cacheProjectRole(auth.userId, project.id, ProjectRole.OWNER);

  return Response.json(
    { id: project.id, name: project.name },
    { status: 201 }
  );
});
