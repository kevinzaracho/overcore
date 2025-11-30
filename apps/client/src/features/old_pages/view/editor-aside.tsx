import { useSearchParams } from "react-router";
import { useQueryJSON } from "../use-query-json";

export function EditorAside() {
  const [searchParams] = useSearchParams();

  const view = searchParams.get("view");

  if (!view) {
    return <>nothing here... ...and pending to develop this view!</>;
  }

  return <EditorAsideInner id={view} />;
}

function EditorAsideInner({ id }: { id: string }) {
  const { queryJSON } = useQueryJSON({ DB_KEY: `page-${id}` });

  if (!queryJSON.data) {
    return <>nothing here... ...and pending to develop this view!</>;
  }

  return <></>;
}
