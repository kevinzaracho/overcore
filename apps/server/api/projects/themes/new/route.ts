import { withProjectOwner } from "@/lib/auth-middleware";
import { logger } from "@/lib/logger";
import { NewThemeSchema } from "@shared/schemas";
import { DEFAULT_THEME_SERIALIZABLE } from "@shared/constants";
import prisma from "@/lib/prisma";
import { to } from "@/lib/to";
import { parseBody } from "@/lib/validation";
import type { Prisma } from "../../../../prisma/generated/client.ts";

export const POST = withProjectOwner(
  async ({ request, projectId }) => {
    const parsed = await parseBody(request, NewThemeSchema);

    if (!parsed.success) {
      return Response.json(
        { error: true, message: "Invalid request data", details: parsed.error },
        { status: 400 }
      );
    }

    const { name, json, setAsCurrentTheme } = parsed.data;

    const [projectErr, project] = await to(
      prisma.project.findUnique({
        where: { id: projectId },
        select: { id: true },
      })
    );

    if (projectErr) {
      logger.error("[themes/new] Error fetching project:", projectErr);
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

    // Use the provided json or default theme
    // Sanitize by serializing and parsing to remove any functions
    const rawThemeData = json ?? DEFAULT_THEME_SERIALIZABLE;
    const themeData = JSON.parse(JSON.stringify(rawThemeData)) as Prisma.InputJsonValue;

    const [themeErr, theme] = await to(
      prisma.theme.create({
        data: {
          name,
          projectId,
          json: themeData,
        },
        select: {
          id: true,
          name: true,
        },
      })
    );

    if (themeErr || !theme) {
      logger.error("[themes/new] Error creating theme:", themeErr);
      return Response.json(
        { error: true, message: "Unable to create theme" },
        { status: 500 }
      );
    }

    // Update project (set current theme if requested, always update updatedAt)
    const [updateErr] = await to(
      prisma.project.update({
        where: { id: projectId },
        data: setAsCurrentTheme
          ? { currentThemeId: theme.id, updatedAt: new Date() }
          : { updatedAt: new Date() },
      })
    );

    if (updateErr) {
      logger.error("[themes/new] Error updating project:", updateErr);
      // Theme was created, so we continue
    }

    return Response.json(
      { ...theme, isCurrentTheme: setAsCurrentTheme },
      { status: 201 }
    );
  },
  { projectIdSource: "body", projectIdField: "projectId" }
);
