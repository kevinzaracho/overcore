import { ReactNode } from "react";
import { Navigate, useLocation } from "react-router";
import { SimpleFallback } from "@components/common/loader/SimpleFallback";
import { ConnectionError } from "../components/ConnectionError";
import { useQueryAuthChecker } from "../hooks/useQueryAuthChecker";

export function OnlyLogged({ children }: { children?: ReactNode }) {
  const { queryAuthChecker } = useQueryAuthChecker();
  const location = useLocation();

  if (queryAuthChecker.isPending) return <SimpleFallback />;

  if (queryAuthChecker.isError) {
    return <ConnectionError />;
  }

  const authResult = queryAuthChecker.data;

  // Network error - show connection error, don't redirect to auth
  if (authResult === "network-error") {
    return <ConnectionError />;
  }

  // Not authenticated - redirect to auth with current path as redirect param
  if (authResult === "unauthenticated") {
    const currentPath = location.pathname + location.search;
    const redirectTo = currentPath !== "/" ? `/auth?redirect=${encodeURIComponent(currentPath)}` : "/auth";
    return <Navigate replace to={redirectTo} />;
  }

  // Authenticated
  return <>{children}</>;
}
