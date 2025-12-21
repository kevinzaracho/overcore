/**
 * Font Family Prop Control
 * 
 * A control for font-family props that shows a font search popover.
 * Reuses the FontSearch component from the fonts feature.
 * 
 * Provides live preview: clicking fonts applies them immediately in the canvas.
 * Closing without "Apply" restores the original value.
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
  /** Called when the value changes in the popover (for live preview) */
  onPreview?: (value: string | undefined) => void;
  /** Called when the popover closes without applying (to clear preview) */
  onClearPreview?: () => void;
}

export function FontFamilyPropControl({
  label,
  value,
  onChange,
  onPreview,
  onClearPreview,
}: FontFamilyPropControlProps) {
  const [popoverOpened, setPopoverOpened] = useState(false);
  const [localValue, setLocalValue] = useState<string | undefined>(undefined);

  // Query to get the font name from the ID
  const queryFont = useFontsourceById(value);

  // Handle font selection in the search - apply preview immediately
  const handleFontSelect = (fontId: string) => {
    setLocalValue(fontId);
    onPreview?.(fontId);
  };

  const handleApply = () => {
    if (localValue !== undefined) {
      onChange(localValue);
    }
    onClearPreview?.();
    setPopoverOpened(false);
  };

  const handleClear = () => {
    onChange(undefined);
    onClearPreview?.();
    setPopoverOpened(false);
  };

  const handleOpenChange = (opened: boolean) => {
    if (opened) {
      setLocalValue(value);
    } else {
      // Popover closed without applying - clear preview
      onClearPreview?.();
    }
    setPopoverOpened(opened);
  };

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
              value={value}
              onChange={handleFontSelect}
            />
            <Divider />
            <Group grow>
              <Button
                size="xs"
                onClick={handleApply}
              >
                Apply
              </Button>
              <Button
                size="xs"
                variant="default"
                leftSection={<IconRefresh size="0.875rem" />}
                onClick={handleClear}
                disabled={!value}
              >
                Clear
              </Button>
            </Group>
          </Stack>
        </Popover.Dropdown>
      </Popover>
    </Group>
  );
}
