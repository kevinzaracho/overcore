import { ProjectRole } from "../roles";

/**
 * Project member information
 */
export interface ProjectMember {
  username: string;
  role: ProjectRole;
  avatarUrl?: string;
}

/**
 * Theme summary information
 */
export interface CurrentTheme {
  id: string;
  name: string;
}

/**
 * Project list item (used in dashboard)
 */
export interface ProjectListItem {
  id: string;
  name: string;
  yourRole: ProjectRole;
  updatedAt: string;
  currentTheme: CurrentTheme | null;
}

/**
 * Complete project details response
 */
export interface ProjectDetails {
  projectId: string;
  name: string;
  yourRole: ProjectRole;
  members: ProjectMember[];
  currentTheme: CurrentTheme | null;
  homePageId: string | null;
}

/**
 * Create project response
 */
export interface CreateProjectResponse {
  id: string;
  name: string;
}

/**
 * Rename project response
 */
export interface RenameProjectResponse {
  id: string;
  name: string;
  updatedAt: string;
}
