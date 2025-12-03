import { Fieldset, Stack, Text } from "@mantine/core";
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
