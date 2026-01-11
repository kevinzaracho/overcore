import { Box, Fieldset, Stack, Text } from "@mantine/core";
import { useMemo } from "react";
import { exampleComponents } from "./exampleComponents";

function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export function Examples({ showcase = false }: { showcase?: boolean }) {
  const components = useMemo(
    () => (showcase ? shuffleArray(exampleComponents) : exampleComponents),
    [showcase]
  );

  return (
    <Stack>
      {components.map((component) => (
        <Fieldset
          p={"md"}
          key={"example-" + component.name}
          legend={
            !showcase ? (
              <Text inherit data-heading style={{ scrollMarginTop: "2rem" }}>
                {component.name}
              </Text>
            ) : null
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
export function ExamplesWithPadding({
  showcase = false,
}: {
  showcase?: boolean;
}) {
  return (
    <Box p="md">
      <Examples showcase={showcase} />
    </Box>
  );
}
