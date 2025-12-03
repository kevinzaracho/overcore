import { Alert, Button, ScrollArea, Stack, Text, Title } from "@mantine/core";
import { IconPlus } from "@tabler/icons-react";
import { ListProjects } from "./ListProjects";
import { openModalNewProject } from "./openModalNewProject";

export function StartSidebar() {
  return (
    <ScrollArea w={"100%"} h={"100%"}>
      <Stack p="md" gap="md">
        <Title order={2}>Welcome!</Title>

        <Text size="lg">
          Create a new project to start building, or continue working on one you
          already have.
        </Text>

        <Text size="lg">
          You can also access projects where you're a member.
        </Text>

        <Alert>
          A project groups your themes, components, and pages in one place. Use
          multiple projects to organize different ideas or clients.
        </Alert>

        <Button
          onClick={openModalNewProject}
          fullWidth
          leftSection={<IconPlus size={"1rem"} />}
        >
          Create Project
        </Button>

        <ListProjects />
      </Stack>
    </ScrollArea>
  );
}
