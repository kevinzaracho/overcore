import { Button, Divider, Group, Stack, Title } from "@mantine/core";
import { IconExternalLink } from "@tabler/icons-react";
import { ReactNode } from "react";

export function MainTemplate({
  children,
  about,
}: {
  children?: ReactNode;
  about: {
    componentName: string;
    componentDescription: string;
    componentLink: string;
  };
}) {
  return (
    <>
      <Stack gap={0}>
        <Stack p={"md"}>
          <Title>{about.componentName}</Title>

          <Title order={4}>{about.componentDescription}</Title>

          <Group>
            <Button
              variant="default"
              component="a"
              href={about.componentLink}
              target="_blank"
              rel="noopener noreferrer"
              rightSection={<IconExternalLink size={"1.25rem"} />}
            >
              Docs
            </Button>
          </Group>
        </Stack>

        <Divider />

        {children}
      </Stack>
    </>
  );
}
