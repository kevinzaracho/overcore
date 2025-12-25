import { ReactNode } from "react";
import { Navigate } from "react-router";
import { SimpleFallback } from "@components/common/loader/SimpleFallback";
import { useQueryAuthChecker } from "../hooks/useQueryAuthChecker";

export function OnlyGuest({ children }: { children?: ReactNode }) {
  const { queryAuthChecker } = useQueryAuthChecker();

  if (queryAuthChecker.isPending) return <SimpleFallback />;

  // On query error or network-error, show auth page anyway
  // User might want to login when connection is restored
  if (queryAuthChecker.isError || queryAuthChecker.data === "network-error") {
    return <>{children}</>;
  }

  // Guest users CAN access auth pages - they might want to login
  // Only redirect if user is already authenticated

  return (
    <>
      {queryAuthChecker.data === "unauthenticated" ? (
        children
      ) : (
        <Navigate replace to={"/"} />
      )}
    </>
  );
}
