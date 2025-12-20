import { Box, Code } from "@mantine/core";
import { useQuery } from "@tanstack/react-query";
import { Fragment } from "react/jsx-runtime";
import { database as db } from "@lib/storage";

export function DatabaseEditorContent() {
  const queryDatabase = useQuery({
    queryKey: ["database"],
    queryFn: async () => {
      const entries = await db.entries();

      return entries;
    },
  });

  return (
    <Box
      pos={"relative"}
      w={"100%"}
      h={"100%"}
      style={{
        overflow: "hidden",
        overscrollBehavior: "contain",
        overflowY: "auto",
      }}
    >
      <Box
        display={"grid"}
        style={{
          gridTemplateColumns: "1fr 1fr",
        }}
      >
        {queryDatabase.data?.map(([key, value]) => (
          <Fragment key={key as string}>
            <Box w={"100%"} pos={"sticky"} top={0} bg={"dark.6"}>
              <Code w={"100%"}>{key as string}</Code>
            </Box>

            <Box w={"100%"} style={{ overflowX: "hidden" }}>
              <Code block>{JSON.stringify(value, null, 2)}</Code>
            </Box>
          </Fragment>
        ))}
      </Box>
    </Box>
  );
}
