/**
 * Audience Card Component
 */

import { Paper, Stack, ThemeIcon, Text, List } from "@mantine/core";
import { IconCheck } from "@tabler/icons-react";
import type { Audience } from "../model/audiences-data";

interface AudienceCardProps {
  audience: Audience;
}

export function AudienceCard({ audience }: AudienceCardProps) {
  return (
    <Paper p="xl" radius="md" bg="light-dark(var(--mantine-color-gray-1), var(--mantine-color-dark-7))" h="100%">
      <Stack gap="lg">
        <ThemeIcon
          size={56}
          radius="md"
          variant="gradient"
        >
          <audience.icon size={28} stroke={1.5} />
        </ThemeIcon>
        <Text fw={700} size="xl">
          {audience.title}
        </Text>
        <Text size="sm" c="dimmed" lh={1.6}>
          {audience.description}
        </Text>
        <List
          spacing="xs"
          size="sm"
          c="dimmed"
          icon={
            <ThemeIcon size={20} radius="xl" variant="light">
              <IconCheck size={12} />
            </ThemeIcon>
          }
        >
          {audience.points.map((point) => (
            <List.Item key={point}>{point}</List.Item>
          ))}
        </List>
      </Stack>
    </Paper>
  );
}
