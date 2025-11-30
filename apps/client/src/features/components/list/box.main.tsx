import { Anchor, Code, Group, List, Stack, Text, Title } from "@mantine/core";
import { IconExternalLink } from "@tabler/icons-react";
import { MainTemplate } from "../main-components/main-template";

export default function BoxMain() {
  return (
    <>
      <MainTemplate
        about={{
          componentName: "Box",
          componentDescription: "Base component for all Mantine components",
          componentLink: "https://mantine.dev/core/box/",
        }}
      >
        <Stack p={"md"}>
          <Title order={5}>Usage</Title>

          <Text>
            <Code>Box</Code> component is used as a base for all other
            components.
          </Text>

          <Text>
            <Code>Box</Code> supports the following features:
          </Text>

          <List>
            <List.Item>
              <Anchor
                component="a"
                href="https://mantine.dev/guides/polymorphic/"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Group gap={"0.25rem"}>
                  <Text inherit>component prop</Text>
                  <IconExternalLink size={"1rem"} />
                </Group>
              </Anchor>
            </List.Item>

            <List.Item>
              <Anchor
                component="a"
                href="https://mantine.dev/styles/style-props/"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Group gap={"0.25rem"}>
                  <Text inherit>style props</Text>
                  <IconExternalLink size={"1rem"} />
                </Group>
              </Anchor>
            </List.Item>

            <List.Item>
              <Anchor
                component="a"
                href="https://mantine.dev/styles/style/"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Group gap={"0.25rem"}>
                  <Text inherit>style prop</Text>
                  <IconExternalLink size={"1rem"} />
                </Group>
              </Anchor>
            </List.Item>
          </List>

          <Text>
            You can use <Code>Box</Code> as a base for your own components or as
            a replacement for HTML elements.
          </Text>
        </Stack>
      </MainTemplate>
    </>
  );
}
