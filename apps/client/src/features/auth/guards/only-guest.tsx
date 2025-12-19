import { ReactNode } from "react";
import { Navigate } from "react-router";
import { SimpleFallback } from "@components/common/loader/SimpleFallback";
import { useQueryAuthChecker } from "../hooks/useQueryAuthChecker";
import { ConnectionError } from "../components/ConnectionError";

export function OnlyGuest({ children }: { children?: ReactNode }) {
  const { queryAuthChecker } = useQueryAuthChecker();

  if (queryAuthChecker.isPending) return <SimpleFallback />;

  if (queryAuthChecker.isError) {
    return <ConnectionError />;
  }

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
