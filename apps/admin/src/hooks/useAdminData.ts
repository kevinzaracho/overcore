import { useQuery } from "@tanstack/react-query";
import { apiGet } from "@lib/api/api-client";
import type {
  AdminDashboardStats,
  AdminPaginatedResponse,
  AdminUserListItem,
  AdminUserDetail,
  AdminProjectListItem,
  AdminProjectDetail,
  AdminSessionListItem,
  AdminErrorLogItem,
  AdminReviewItem,
} from "@overcore/shared/types";

/**
 * Hook to fetch admin dashboard stats
 */
export function useAdminDashboard() {
  return useQuery({
    queryKey: ["admin", "dashboard"],
    queryFn: () => apiGet<AdminDashboardStats>("/admin/dashboard"),
    staleTime: 1000 * 30,
  });
}

/**
 * Hook to fetch paginated user list
 */
export function useAdminUsers(page: number, search: string) {
  return useQuery({
    queryKey: ["admin", "users", page, search],
    queryFn: () =>
      apiGet<AdminPaginatedResponse<AdminUserListItem>>(
        `/admin/users?page=${page}&pageSize=20${search ? `&search=${encodeURIComponent(search)}` : ""}`
      ),
  });
}

/**
 * Hook to fetch user detail
 */
export function useAdminUserDetail(userId: string) {
  return useQuery({
    queryKey: ["admin", "users", userId],
    queryFn: () => apiGet<AdminUserDetail>(`/admin/users/${userId}`),
    enabled: !!userId,
  });
}

/**
 * Hook to fetch paginated project list
 */
export function useAdminProjects(page: number, search: string) {
  return useQuery({
    queryKey: ["admin", "projects", page, search],
    queryFn: () =>
      apiGet<AdminPaginatedResponse<AdminProjectListItem>>(
        `/admin/projects?page=${page}&pageSize=20${search ? `&search=${encodeURIComponent(search)}` : ""}`
      ),
  });
}

/**
 * Hook to fetch project detail
 */
export function useAdminProjectDetail(projectId: string) {
  return useQuery({
    queryKey: ["admin", "projects", projectId],
    queryFn: () =>
      apiGet<AdminProjectDetail>(`/admin/projects/${projectId}`),
    enabled: !!projectId,
  });
}

/**
 * Hook to fetch active sessions
 */
export function useAdminSessions(page: number) {
  return useQuery({
    queryKey: ["admin", "sessions", page],
    queryFn: () =>
      apiGet<AdminPaginatedResponse<AdminSessionListItem>>(
        `/admin/sessions?page=${page}&pageSize=20`
      ),
  });
}

/**
 * Hook to fetch error logs
 */
export function useAdminErrors(
  page: number,
  filters?: { source?: string; level?: string }
) {
  const params = new URLSearchParams({ page: String(page), pageSize: "20" });
  if (filters?.source) params.set("source", filters.source);
  if (filters?.level) params.set("level", filters.level);

  return useQuery({
    queryKey: ["admin", "errors", page, filters],
    queryFn: () =>
      apiGet<AdminPaginatedResponse<AdminErrorLogItem>>(
        `/admin/errors?${params.toString()}`
      ),
  });
}

/**
 * Hook to fetch reviews
 */
export function useAdminReviews(page: number) {
  return useQuery({
    queryKey: ["admin", "reviews", page],
    queryFn: () =>
      apiGet<AdminPaginatedResponse<AdminReviewItem>>(
        `/admin/reviews?page=${page}&pageSize=20`
      ),
  });
}
