import { ScrollArea } from "@mantine/core";
import { Suspense } from "react";
import { useParams } from "react-router";
import { listComponents } from "../list";

export function AsideComponents() {
  const params = useParams();

  if (!params.id) {
    return <></>;
  }

  const Component = listComponents[params.id as keyof typeof listComponents];

  /* const componentName = params.id as keyof typeof listComponents; */

  if (!Component) {
    return <></>;
  }

  return (
    <Suspense fallback={<></>}>
      <ScrollArea h={"100%"}>
        <Component.Aside />
      </ScrollArea>
    </Suspense>
  );
}
