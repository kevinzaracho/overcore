import { withAuth } from "@/lib/auth-middleware";
import prisma from "@/lib/prisma";
import { error, success, validationError } from "@/lib/response";
import { ProjectRole } from "@shared/roles";
import { parseBody } from "@/lib/validation";
import { NewProjectSchema } from "@shared/schemas";

export const POST = withAuth(async ({ request, auth }) => {
  const parsed = await parseBody(request, NewProjectSchema);

  if (!parsed.success) {
    return validationError(parsed.error);
  }

  try {
    const project = await prisma.project.create({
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
    });

    return success({ id: project.id, name: project.name }, 201);
  } catch (err) {
    console.error("Error creating new project:", err);
    return error("Failed to create project", 500);
  }
});
