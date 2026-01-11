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
    <Paper p="xl" h="100%" shadow="md">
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
