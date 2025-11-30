import { Suspense } from "react";
import { useParams, useSearchParams } from "react-router";
import ViewPages from "../../old_pages/view/view";
import { listComponents } from "../list";
import { NoneSelected } from "./none-selected";

export function MainComponents() {
  const [searchParams] = useSearchParams();

  const params = useParams();

  if (searchParams.has("view")) {
    return <ViewPages />;
  }

  if (!params.id) {
    return <NoneSelected />;
  }

  const Component = listComponents[params.id as keyof typeof listComponents];

  if (!Component) {
    return <NoneSelected />;
  }

  return (
    <Suspense fallback={<></>}>
      <Component.Main />
    </Suspense>
  );
}
