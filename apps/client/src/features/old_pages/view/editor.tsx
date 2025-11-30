import { Box, Paper, ScrollArea, Stack, Text } from "@mantine/core";
import { useSearchParams } from "react-router";
import { ElementNode } from "../../../types";
import { useQueryJSON } from "../use-query-json";

export function SidebarEditor() {
  const [searchParams] = useSearchParams();

  const view = searchParams.get("view");

  if (!view) {
    return <>nothing here... ...and pending to develop this view!</>;
  }

  return <Editor id={view} />;
}

function Editor({ id }: { id: string }) {
  const { queryJSON } = useQueryJSON({ DB_KEY: `page-${id}` });

  if (!queryJSON.data) {
    return <>nothing here... ...and pending to develop this view!</>;
  }

  return (
    <Box
      bg={"dark.8"}
      w={"100%"}
      h={"100%"}
      pos={"relative"}
      display={"grid"}
      style={{ gridTemplateRows: "1fr", overflow: "hidden" }}
    >
      <ScrollArea
        w={"100%"}
        h={"100%"}
        type="always"
        scrollbars="xy"
        styles={{
          viewport: {
            overscrollBehavior: "contain",
          },
        }}
      >
        <Stack gap={"xs"} p={"xs"}>
          {Array.isArray(queryJSON.data) ? (
            queryJSON.data.map((element) => {
              return (
                <CardComponent
                  key={JSON.stringify(element, null, 2)}
                  element={element}
                />
              );
            })
          ) : (
            <CardComponent
              key={JSON.stringify(queryJSON.data, null, 2)}
              element={queryJSON.data}
            />
          )}
        </Stack>
      </ScrollArea>
    </Box>
  );
}

function CardComponent({
  element,
  offset,
}: {
  element: ElementNode;
  offset?: boolean;
}) {
  return (
    <Stack gap={"xs"} ml={offset ? "xs" : 0}>
      <Paper shadow="xs" p={"xs"}>
        <Text size="sm">{element.component}</Text>
      </Paper>

      {element.children && typeof element.children !== "string" ? (
        Array.isArray(element.children) ? (
          element.children.map((child) => (
            <CardComponent
              key={JSON.stringify(child, null, 2)}
              element={child}
              offset
            />
          ))
        ) : (
          <CardComponent element={element.children} offset />
        )
      ) : null}
    </Stack>
  );
}
