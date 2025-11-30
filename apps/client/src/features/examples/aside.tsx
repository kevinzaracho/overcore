import {
  Divider,
  Group,
  ScrollArea,
  Stack,
  TableOfContents,
  Text,
  Title,
} from "@mantine/core";
import classes from "./aside.module.css";

export function AsideExamples() {
  return (
    <ScrollArea w={"100%"} h={"100%"}>
      <Stack gap={0}>
        <Stack p={"md"}>
          <Group>
            <Title order={2}>Example components</Title>
          </Group>

          <Text c="dimmed">
            Explore the components to preview the theme across variants.
          </Text>

          <Text c="dimmed">All styles follow the global theme.</Text>
        </Stack>

        <Divider />

        <Stack p={"md"}>
          <Text size={"sm"} fw={"bold"}>
            Table of contents
          </Text>

          <TableOfContents
            size={"sm"}
            radius={0}
            variant="light"
            scrollSpyOptions={{
              selector: "[data-heading]",
            }}
            getControlProps={({ data }) => ({
              onClick: () =>
                data.getNode().scrollIntoView({
                  behavior: "smooth",
                }),
              children: data.value,
            })}
            classNames={classes}
          />
        </Stack>
      </Stack>
    </ScrollArea>
  );
}
