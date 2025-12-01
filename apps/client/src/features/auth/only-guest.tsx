import { ReactNode } from "react";
import { Navigate } from "react-router";
import { Fallback } from "../loader/fallback";
import { useQueryAuthChecker } from "./useQueryAuthChecker";
import { ConnectionError } from "./ConnectionError";

export function OnlyGuest({ children }: { children?: ReactNode }) {
  const { queryAuthChecker } = useQueryAuthChecker();

  if (queryAuthChecker.isPending) return <Fallback />;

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
