import { Button, Group, Stack, Text, ThemeIcon } from "@mantine/core";
import { IconPlus } from "@tabler/icons-react";
import { useState } from "react";
import { InputCreateFile } from "./input-create-file";

export function ButtonCreate() {
  const [creating, setCreating] = useState(false);

  return (
    <Stack gap={0}>
      {!creating ? (
        <Button
          px={"xs"}
          variant="subtle"
          fullWidth
          radius={0}
          justify="start"
          h={"auto"}
          py={0}
          onClick={() => setCreating(true)}
          styles={{
            root: {
              border: "none",
            },
          }}
        >
          <Group gap={"xs"}>
            <ThemeIcon color="dimmed" variant="subtle" size={"xs"}>
              <IconPlus size={"1rem"} />
            </ThemeIcon>

            <Text size="md">Create new file</Text>
          </Group>
        </Button>
      ) : null}

      {creating ? <InputCreateFile setCreating={setCreating} /> : null}
    </Stack>
  );
}
