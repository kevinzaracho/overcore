/**
 * DesignerGroupHeader - Compact collapsible section header for designer mode
 *
 * Shows a label, separator line, count of set values, and a collapsible chevron.
 */

import { Badge, Box, Group, Text, UnstyledButton } from "@mantine/core";
import { IconChevronRight } from "@tabler/icons-react";
import { useState } from "react";

interface DesignerGroupHeaderProps {
  label: string;
  setCount?: number;
  defaultExpanded?: boolean;
  children: React.ReactNode;
}

export function DesignerGroupHeader({
  label,
  setCount = 0,
  defaultExpanded = true,
  children,
}: DesignerGroupHeaderProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);

  return (
    <div>
      <UnstyledButton
        onClick={() => setExpanded(!expanded)}
        w="100%"
        py={2}
      >
        <Group gap={6} align="center" wrap="nowrap">
          <IconChevronRight
            size={10}
            color="var(--mantine-color-dimmed)"
            style={{ transition: "rotate 150ms ease", rotate: expanded ? "90deg" : undefined }}
          />
          <Text size="10px" fw={600} tt="uppercase" lts="0.5px" c="dimmed">
            {label}
          </Text>
          {setCount > 0 && (
            <Badge size="sm" variant="light">{setCount}</Badge>
          )}
          <Box flex={1} h={1} bg="var(--mantine-color-default-border)" />
        </Group>
      </UnstyledButton>
      {expanded && children}
    </div>
  );
}
