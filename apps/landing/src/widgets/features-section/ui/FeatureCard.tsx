/**
 * Feature Card Component
 */

import { Paper, Stack, ThemeIcon, Text } from "@mantine/core";
import type { Feature } from "../model/features-data";

interface FeatureCardProps {
  feature: Feature;
}

export function FeatureCard({ feature }: FeatureCardProps) {
  return (
    <Paper p="xl" radius="md" bg="light-dark(var(--mantine-color-gray-1), var(--mantine-color-dark-7))" h="100%">
      <Stack gap="md">
        <ThemeIcon
          size={48}
          radius="md"
          variant="gradient"
          gradient={feature.gradient}
        >
          <feature.icon size={26} stroke={1.5} />
        </ThemeIcon>
        <Text fw={600} size="lg">
          {feature.title}
        </Text>
        <Text size="sm" c="dimmed" lh={1.6}>
          {feature.description}
        </Text>
      </Stack>
    </Paper>
  );
}
