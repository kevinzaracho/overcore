/**
 * Font Family Prop Control
 * 
 * A control for font-family props that shows a font search popover.
 * Reuses the FontSearch component from the fonts feature.
 */

import {
  Button,
  Divider,
  Group,
  Popover,
  Skeleton,
  Stack,
  Text,
} from "@mantine/core";
import { IconRefresh } from "@tabler/icons-react";
import { useState } from "react";
import { FontSearch } from "@hooks/fonts/font-search";
import { useFontsourceById } from "@hooks/fonts/use-fontsource-by-id";

export interface FontFamilyPropControlProps {
  label?: string;
  value: string | undefined;
  onChange: (value: string | undefined) => void;
  description?: string;
}

export function FontFamilyPropControl({
  label,
  value,
  onChange,
}: FontFamilyPropControlProps) {
  const [popoverOpened, setPopoverOpened] = useState(false);
  const [localFont, setLocalFont] = useState<string | null>(null);

  // Query to get the font name from the ID
  const queryFont = useFontsourceById(value);

  const handleApply = () => {
    onChange(localFont ?? undefined);
    setPopoverOpened(false);
  };

  const handleClear = () => {
    onChange(undefined);
    setPopoverOpened(false);
  };

  const handleOpenChange = (opened: boolean) => {
    setPopoverOpened(opened);
    if (opened) {
      setLocalFont(value ?? null);
    } else {
      setLocalFont(null);
    }
  };

  const hasChanges = localFont !== null && localFont !== value;

  return (
    <Group justify="space-between" wrap="nowrap" gap="md">
      {label && (
        <Text size="sm" style={{ minWidth: 0 }}>
          {label}
        </Text>
      )}

      <Popover withArrow opened={popoverOpened} onChange={handleOpenChange}>
        <Popover.Target>
          <Button
            size="xs"
            variant="default"
            onClick={() => setPopoverOpened((o) => !o)}
          >
            {!value ? "System" : null}

            {value ? (
              <>
                {queryFont.isPending ? <Skeleton w={60}>Custom...</Skeleton> : null}
                {queryFont.data ? queryFont.data.family : value}
              </>
            ) : null}
          </Button>
        </Popover.Target>

        <Popover.Dropdown>
          <Stack gap="sm">
            <FontSearch
              value={localFont ?? value}
              onChange={setLocalFont}
            />
            <Divider />
            <Group gap="xs">
              <Button
                size="xs"
                variant="subtle"
                leftSection={<IconRefresh size="0.875rem" />}
                onClick={handleClear}
                disabled={!value}
              >
                Clear
              </Button>
              <Button
                size="xs"
                onClick={handleApply}
                disabled={!hasChanges}
                style={{ marginLeft: "auto" }}
              >
                Apply
              </Button>
            </Group>
          </Stack>
        </Popover.Dropdown>
      </Popover>
    </Group>
  );
}
