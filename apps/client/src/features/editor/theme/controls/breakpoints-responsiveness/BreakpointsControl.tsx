import {
  ActionIcon,
  Button,
  DEFAULT_THEME,
  Group,
  NumberInput,
  Popover,
  Stack,
  Text,
} from "@mantine/core";
import { notifications } from "@mantine/notifications";
import { useState, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useThemeEditorContext } from "../../hooks/useThemeEditorContext";
import { InputLabelInfoGroup } from "../../components/InputLabelInfoGroup";

const BREAKPOINT_KEYS = ["xs", "sm", "md", "lg", "xl"] as const;
type BreakpointKey = (typeof BREAKPOINT_KEYS)[number];

function parseBreakpointValue(value: string | number): number {
  if (typeof value === "number") return value;
  const match = value.match(/([0-9.]+)em/i);
  if (match) return parseFloat(match[1]);
  return 0;
}

function BreakpointPopover({ breakpointKey }: { breakpointKey: BreakpointKey }) {
  const { t } = useTranslation("editor");
  const { themeData, updateTheme, isWorking } = useThemeEditorContext();

  const breakpoints = themeData?.breakpoints ?? DEFAULT_THEME.breakpoints;
  const breakpointValue = breakpoints[breakpointKey];
  const currentValue = parseBreakpointValue(breakpointValue);

  const [popoverOpened, setPopoverOpened] = useState(false);
  
  // Track original value for restore on cancel
  const originalValueRef = useRef<string | null>(null);
  const hasAppliedRef = useRef(false);

  const handleApply = () => {
    hasAppliedRef.current = true;
    setPopoverOpened(false);
  };

  const handleValueChange = (val: number) => {
    try {
      const newBreakpoints = { ...breakpoints };
      newBreakpoints[breakpointKey] = `${val}em`;
      updateTheme({ breakpoints: newBreakpoints });
    } catch (error) {
      notifications.show({
        title: t("failedToUpdateBreakpoint"),
        message: error instanceof Error ? error.message : t("unknownError"),
        color: "red",
      });
    }
  };

  const handleOpenChange = (opened: boolean) => {
    if (opened) {
      originalValueRef.current = breakpointValue as string;
      hasAppliedRef.current = false;
    } else {
      if (!hasAppliedRef.current && originalValueRef.current !== null) {
        try {
          const newBreakpoints = { ...breakpoints };
          newBreakpoints[breakpointKey] = originalValueRef.current;
          updateTheme({ breakpoints: newBreakpoints });
        } catch (error) {
          // Ignore errors on restore
        }
      }
    }
    setPopoverOpened(opened);
  };

  return (
    <Popover withArrow width={200} opened={popoverOpened} onChange={handleOpenChange}>
      <Popover.Target>
        <ActionIcon 
          size="md" 
          variant="default" 
          disabled={isWorking}
          onClick={() => setPopoverOpened((o) => !o)}
        >
          <Text size="xs" fw={600}>
            {breakpointKey}
          </Text>
        </ActionIcon>
      </Popover.Target>

      <Popover.Dropdown>
        {breakpointValue ? (
          <Stack gap="sm">
            <NumberInput
              label={t("breakpointLabel", { key: breakpointKey })}
              value={currentValue}
              min={0}
              max={200}
              step={1}
              onChange={(v) => handleValueChange(typeof v === "string" ? parseFloat(v) || 0 : (v ?? 0))}
              disabled={isWorking}
            />
            <Button
              size="xs"
              onClick={handleApply}
              disabled={isWorking}
            >
              {t("apply")}
            </Button>
          </Stack>
        ) : (
          <Text c="red">{t("errorBreakpointNotDefined", { key: breakpointKey })}</Text>
        )}
      </Popover.Dropdown>
    </Popover>
  );
}

export function BreakpointsControl() {
  const { t } = useTranslation("editor");
  const { themeData } = useThemeEditorContext();

  return (
    <Group justify="space-between">
      <InputLabelInfoGroup
        label={t("breakpoints")}
        info={
          <Text size="sm">
            {t("breakpointsInfoFull")}
          </Text>
        }
      />

      {!themeData?.breakpoints ? (
        <Text c="red" size="sm">
          {t("errorLoadingBreakpoints")}
        </Text>
      ) : (
        <ActionIcon.Group>
          {BREAKPOINT_KEYS.map((key) => (
            <BreakpointPopover key={key} breakpointKey={key} />
          ))}
        </ActionIcon.Group>
      )}
    </Group>
  );
}
