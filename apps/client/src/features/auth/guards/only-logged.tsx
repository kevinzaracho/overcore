import { ReactNode } from "react";
import { Navigate, useLocation } from "react-router";
import { SimpleFallback } from "@components/common/loader/SimpleFallback";
import { useQueryAuthChecker } from "../hooks/useQueryAuthChecker";
import { useGuestMode } from "../hooks/useGuestMode";

export function OnlyLogged({ children }: { children?: ReactNode }) {
  const { queryAuthChecker } = useQueryAuthChecker();
  const { isGuestMode } = useGuestMode();
  const location = useLocation();

  if (queryAuthChecker.isPending) return <SimpleFallback />;

  // On query error, allow access - connection indicator will show in sidebar
  if (queryAuthChecker.isError) {
    return <>{children}</>;
  }

  const authResult = queryAuthChecker.data;

  // Network error - allow access, connection indicator will show in sidebar
  // User can continue working offline and save when connection is restored
  if (authResult === "network-error") {
    return <>{children}</>;
  }

  // Guest mode - allow access with local storage
  if (isGuestMode) {
    return <>{children}</>;
  }

  // Not authenticated and not guest - redirect to auth with current path as redirect param
  if (authResult === "unauthenticated") {
    const currentPath = location.pathname + location.search;
    const redirectTo = currentPath !== "/" ? `/auth?redirect=${encodeURIComponent(currentPath)}` : "/auth";
    return <Navigate replace to={redirectTo} />;
  }

  // Authenticated
  return <>{children}</>;
}
