import { Box, Fieldset, Stack, Text } from "@mantine/core";
import { exampleComponents } from "./exampleComponents";

export function Examples({ showcase = false }: { showcase?: boolean }) {
  return (
    <Stack>
      {exampleComponents.map((component) => (
        <Fieldset
          key={"example-" + component.name}
          legend={
            <Text
              inherit
              {...(!showcase
                ? {
                    "data-heading": true,
                    style: {
                      scrollMarginTop: "2rem",
                    },
                  }
                : {})}
            >
              {component.name}
            </Text>
          }
        >
          {component.content}
        </Fieldset>
      ))}
    </Stack>
  );
}

/**
 * Examples wrapped with padding - for use in routes where Box can't be lazy loaded directly
 */
export function ExamplesWithPadding({ showcase = false }: { showcase?: boolean }) {
  return (
    <Box p="md">
      <Examples showcase={showcase} />
    </Box>
  );
}
