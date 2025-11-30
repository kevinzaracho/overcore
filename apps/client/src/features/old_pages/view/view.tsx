import { useSearchParams } from "react-router";
import { Fragment } from "react/jsx-runtime";
import { renderJsonNode } from "../../../renderer";
import { components } from "../../core/components";
import { useQueryJSON } from "../use-query-json";

export default function ViewPages() {
  const [searchParams] = useSearchParams();

  const view = searchParams.get("view");

  if (!view) {
    return <>nothing here... ...and pending to develop this view!</>;
  }

  return <Page id={view} />;
}

function Page({ id }: { id: string }) {
  const { queryJSON } = useQueryJSON({ DB_KEY: `page-${id}` });

  const options = {
    components: {
      ...components,
    },
    functions: {},
  };

  if (!queryJSON.data) {
    return <>loading... ...and pending to develop this view!</>;
  }

  return Array.isArray(queryJSON.data)
    ? queryJSON.data.map((node, idx) => (
        <Fragment key={`page-${id}-node-${idx}`}>
          {renderJsonNode(node, options)}
        </Fragment>
      ))
    : renderJsonNode(queryJSON.data, options);
}
