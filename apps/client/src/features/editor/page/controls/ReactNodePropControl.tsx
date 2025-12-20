/**
 * ReactNode Prop Control
 * 
 * A control for props that accept ReactNode values (like leftSection, rightSection, children).
 * Instead of selecting icons, this opens the AddComponentPopup to add a child component.
 * 
 * For slot props, the value can be:
 * - undefined: No value set
 * - SlotValue: An object with type and props (e.g., { type: "TablerIcon", props: { icon: "..." } })
 * - PageNode-like: A component node to be rendered
 */

import {
  ActionIcon,
  Box,
  Button,
  Group,
  Text,
  ThemeIcon,
  Tooltip,
} from "@mantine/core";
import { IconPlus, IconX } from "@tabler/icons-react";
import { useCallback, createElement, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { AddComponentPopup } from "@features/pages/components/AddComponentPopup";
import { getComponentIcon } from "@features/pages/component-icons";
import { getTablerIcon } from "@features/pages/tabler-icons";

// SlotValue interface - same as in SlotPropControl for backwards compatibility
export interface SlotValue {
  type: string;
  props: Record<string, unknown>;
}

interface ReactNodePropControlProps {
  label: string;
  value: SlotValue | undefined;
  onChange: (value: SlotValue | undefined) => void;
  description?: string;
}

export function ReactNodePropControl({
  label,
  value,
  onChange,
  description,
}: ReactNodePropControlProps) {
  const { t } = useTranslation("pages");

  // Handle component selection from popup
  const handleSelect = useCallback(
    (type: string) => {
      // Create a SlotValue for the selected component
      // The default props will be determined by the component type
      let defaultProps: Record<string, unknown> = {};
      
      if (type === "TablerIcon") {
        defaultProps = {
          icon: "IconStar",
          color: "currentColor",
          size: "1em",
          strokeWidth: 2,
        };
      }
      
      onChange({
        type,
        props: defaultProps,
      });
    },
    [onChange]
  );

  const handleClear = useCallback(() => {
    onChange(undefined);
  }, [onChange]);

  // Get display info for current value
  const displayInfo = useMemo(() => {
    if (!value) {
      return { hasValue: false, label: t("addComponent"), icon: null };
    }

    const componentType = value.type;
    
    // Special case for TablerIcon - show the actual icon
    if (componentType === "TablerIcon" && value.props.icon) {
      const iconName = value.props.icon as string;
      const Icon = getTablerIcon(iconName);
      return {
        hasValue: true,
        label: iconName.replace(/^Icon/, ""),
        icon: Icon ? createElement(Icon, { size: "0.875rem" }) : null,
      };
    }

    // For other components, show component icon
    const ComponentIcon = getComponentIcon(componentType);
    return {
      hasValue: true,
      label: componentType,
      icon: createElement(ComponentIcon, { size: "0.875rem" }),
    };
  }, [value, t]);

  return (
    <Group justify="space-between" wrap="nowrap">
      <Box style={{ minWidth: 0, flex: 1 }}>
        <Text size="sm">{label}</Text>
        {description && (
          <Text size="xs" c="dimmed" lineClamp={1}>
            {description}
          </Text>
        )}
      </Box>

      <Group gap="xs" wrap="nowrap">
        {displayInfo.hasValue ? (
          <>
            <Button
              variant="default"
              size="xs"
              leftSection={displayInfo.icon}
              onClick={() => {
                // For now, clicking the button with a value doesn't do anything
                // TODO: Could open a popover to edit the component props
              }}
            >
              {displayInfo.label}
            </Button>
            <Tooltip label={t("remove")}>
              <ActionIcon
                size="sm"
                variant="subtle"
                color="gray"
                onClick={handleClear}
              >
                <IconX size="0.875rem" />
              </ActionIcon>
            </Tooltip>
          </>
        ) : (
          <AddComponentPopup
            onSelect={handleSelect}
            buttonVariant="button"
            buttonLabel={t("addComponent")}
            tooltipLabel={t("addComponent")}
            submenuPosition="left"
          />
        )}
      </Group>
    </Group>
  );
}
