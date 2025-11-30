import { Anchor, Center, Stack, Text, ThemeIcon } from "@mantine/core";
import { IconComponents } from "@tabler/icons-react";
import { useNavigate } from "react-router";
import { components } from "../../core/components";

export function NoneSelected() {
  const navigate = useNavigate();

  function handleRandom() {
    const componentKeys = Object.keys(components);
    const randomComponent =
      componentKeys[Math.floor(Math.random() * componentKeys.length)];
    navigate(`/components/${randomComponent}`);
  }

  return (
    <>
      <Center h={"100dvh"}>
        <Stack align="center">
          <ThemeIcon size={"5rem"} variant="transparent">
            <IconComponents size={"5rem"} />
          </ThemeIcon>

          <Text size="sm" c={"dimmed"}>
            Select a component from the sidebar.
          </Text>

          <Text size="sm" c={"dimmed"}>
            Or chose{" "}
            <Anchor
              inline
              inherit
              onClick={() => {
                handleRandom();
              }}
            >
              random
            </Anchor>
            .
          </Text>
        </Stack>
      </Center>
    </>
  );
}
