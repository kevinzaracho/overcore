import { COOKIE_NAMES } from "./cookieConfig";
import { parseCookies } from "./parseCookies";
import prisma from "./prisma";
import { ProjectRole, hasMinimumRole } from "@shared/roles";

export type AuthResult =
  | { authenticated: true; userId: string; sessionToken: string }
  | { authenticated: false; userId: null; sessionToken: null };

/**
 * Get authenticated user ID from request
 */
export async function getAuth(request: Request): Promise<AuthResult> {
  const cookies = parseCookies(request);
  const session = cookies.get(COOKIE_NAMES.session);

  if (!session) {
    return { authenticated: false, userId: null, sessionToken: null };
  }

  const dbSession = await prisma.session.findUnique({
    where: { token: session.value },
    select: { userId: true, expiresAt: true },
  });

  if (!dbSession) {
    return { authenticated: false, userId: null, sessionToken: null };
  }

  if (dbSession.expiresAt < new Date()) {
    // Clean up expired session
    await prisma.session.delete({ where: { token: session.value } }).catch(() => {});
    return { authenticated: false, userId: null, sessionToken: null };
  }

  // Verify user exists and is not soft-deleted
  const user = await prisma.user.findUnique({
    where: { id: dbSession.userId },
    select: { id: true },
  });

  if (!user) {
    // Clean up session for non-existent/deleted user
    await prisma.session.delete({ where: { token: session.value } }).catch(() => {});
    return { authenticated: false, userId: null, sessionToken: null };
  }

  return { authenticated: true, userId: dbSession.userId, sessionToken: session.value };
}

/**
 * Get user's role in a project
 */
export async function getUserProjectRole(
  userId: string,
  projectId: string
): Promise<string | null> {
  const membership = await prisma.projectUserMember.findFirst({
    where: { userId, projectId },
    select: { role: true },
  });

  return membership?.role ?? null;
}

/**
 * Check if user is a member of a project
 */
export async function isMemberOfProject(userId: string, projectId: string): Promise<boolean> {
  const role = await getUserProjectRole(userId, projectId);
  return role !== null;
}

/**
 * Check if user has at least the required role in a project
 */
export async function hasProjectRole(
  userId: string,
  projectId: string,
  requiredRole: ProjectRole
): Promise<boolean> {
  const role = await getUserProjectRole(userId, projectId);
  if (!role) return false;
  return hasMinimumRole(role, requiredRole);
}

/**
 * Check if user is owner of a project
 */
export async function isProjectOwner(userId: string, projectId: string): Promise<boolean> {
  return hasProjectRole(userId, projectId, ProjectRole.OWNER);
}

/**
 * Check if user can edit a project (owner or editor)
 */
export async function canEditProject(userId: string, projectId: string): Promise<boolean> {
  return hasProjectRole(userId, projectId, ProjectRole.EDITOR);
}
