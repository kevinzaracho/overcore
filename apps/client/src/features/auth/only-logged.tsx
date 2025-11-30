import { ReactNode } from "react";
import { Navigate } from "react-router";
import { Fallback } from "../loader/fallback";
import { ConnectionError } from "./ConnectionError";
import { useQueryAuthChecker } from "./useQueryAuthChecker";

export function OnlyLogged({ children }: { children?: ReactNode }) {
  const { queryAuthChecker } = useQueryAuthChecker();

  if (queryAuthChecker.isPending) return <Fallback />;

  if (queryAuthChecker.isError) {
    return <ConnectionError />;
  }

  return (
    <>
      {queryAuthChecker.data === true ? (
        children
      ) : (
        <Navigate replace to={"/auth"} />
      )}
    </>
  );
}
