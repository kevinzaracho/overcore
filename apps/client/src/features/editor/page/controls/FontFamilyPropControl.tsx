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
import { useRef, useState } from "react";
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
  // Store the original value when popover opens (for restore on cancel)
  const originalValueRef = useRef<string | undefined>(undefined);
  // Track if user has applied the changes
  const hasAppliedRef = useRef(false);

  // Query to get the font name from the ID
  const queryFont = useFontsourceById(value);

  // Handle font selection in the search - apply immediately for live preview
  const handleFontSelect = (fontId: string) => {
    onChange(fontId);
  };

  const handleApply = () => {
    // Mark as applied so closing doesn't restore
    hasAppliedRef.current = true;
    setPopoverOpened(false);
  };

  const handleClear = () => {
    onChange(undefined);
    hasAppliedRef.current = true;
    setPopoverOpened(false);
  };

  const handleOpenChange = (opened: boolean) => {
    if (opened) {
      // Save the original value when opening
      originalValueRef.current = value;
      hasAppliedRef.current = false;
    } else {
      // Closing the popover
      if (!hasAppliedRef.current) {
        // User didn't apply, restore original value
        onChange(originalValueRef.current);
      }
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
