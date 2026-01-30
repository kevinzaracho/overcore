/**
 * Audience Card Component
 */

import { Paper, Stack, ThemeIcon, Text, List } from "@mantine/core";
import { IconCheck } from "@tabler/icons-react";
import { useTranslation } from "react-i18next";
import type { Audience } from "../model/audiences-data";

interface AudienceCardProps {
  audience: Audience;
}

export function AudienceCard({ audience }: AudienceCardProps) {
  const { t } = useTranslation("landing");

  return (
    <Paper p="xl" radius="md" shadow="md" h="100%">
      <Stack gap="lg">
        <ThemeIcon size={56} radius="md" variant="gradient">
          <audience.icon size={28} stroke={1.5} />
        </ThemeIcon>
        <Text fw={700} size="xl">
          {t(audience.titleKey)}
        </Text>
        <Text size="sm" c="dimmed" lh={1.6}>
          {t(audience.descriptionKey)}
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
          {audience.pointKeys.map((pointKey) => (
            <List.Item key={pointKey}>{t(pointKey)}</List.Item>
          ))}
        </List>
      </Stack>
    </Paper>
  );
}
