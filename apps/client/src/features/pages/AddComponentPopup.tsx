/**
 * Add Component Popup
 *
 * Popup for selecting a Mantine component to add to the page.
 * Shows categories with hover to reveal components in secondary panel.
 */

import {
  ActionIcon,
  Box,
  Button,
  Paper,
  Popover,
  ScrollArea,
  Stack,
  Text,
  TextInput,
  ThemeIcon,
  Tooltip,
} from "@mantine/core";
import { IconChevronRight, IconPlus, IconSearch } from "@tabler/icons-react";
import React, { useState, useMemo, useCallback } from "react";
import { componentCategories } from "./mantine-components";
import { getComponentIcon, getCategoryIcon } from "./component-icons";

interface AddComponentPopupProps {
  onSelect: (type: string) => void;
  disabled?: boolean;
  buttonVariant?: "icon" | "button";
  buttonLabel?: string;
  tooltipLabel?: string;
  fullWidth?: boolean;
}

export function AddComponentPopup({
  onSelect,
  disabled = false,
  buttonVariant = "icon",
  buttonLabel = "Add Component",
  tooltipLabel = "Add component",
  fullWidth = false,
}: AddComponentPopupProps) {
  const [opened, setOpened] = useState(false);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  const handleOpenChange = useCallback((isOpened: boolean) => {
    setOpened(isOpened);
    if (!isOpened) {
      setSearch("");
      setActiveCategory(null);
    }
  }, []);

  const handleSearchChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setSearch(e.currentTarget.value);
      setActiveCategory(null);
    },
    []
  );

  const handleSelect = useCallback(
    (type: string) => {
      onSelect(type);
      setOpened(false);
      setSearch("");
      setActiveCategory(null);
    },
    [onSelect]
  );

  // Filter categories based on search
  const filteredCategories = useMemo(() => {
    if (!search.trim()) {
      return componentCategories;
    }

    const searchLower = search.toLowerCase();
    const result: Record<string, readonly string[]> = {};

    for (const [category, components] of Object.entries(componentCategories)) {
      if (category.toLowerCase().includes(searchLower)) {
        result[category] = components;
        continue;
      }
      const filtered = components.filter((comp) =>
        comp.toLowerCase().includes(searchLower)
      );
      if (filtered.length > 0) {
        result[category] = filtered;
      }
    }

    return result;
  }, [search]);

  // Get components for active category
  const activeCategoryComponents = useMemo(() => {
    if (!activeCategory) return [];
    const categories = filteredCategories as Record<string, readonly string[]>;
    const components = categories[activeCategory];
    return components ? [...components] : [];
  }, [activeCategory, filteredCategories]);

  // Memoize category list
  const categoryList = useMemo(() => {
    const entries = Object.entries(filteredCategories);

    if (entries.length === 0) {
      return (
        <Text size="sm" c="dimmed" ta="center" py="md">
          No components found
        </Text>
      );
    }

    return entries.map(([category]) => (
      <CategoryButton
        key={category}
        category={category}
        isActive={activeCategory === category}
        onHover={setActiveCategory}
      />
    ));
  }, [filteredCategories, activeCategory]);

  // Memoize component list
  const componentList = useMemo(() => {
    return activeCategoryComponents.map((comp) => (
      <ComponentButton key={comp} component={comp} onSelect={handleSelect} />
    ));
  }, [activeCategoryComponents, handleSelect]);

  const trigger =
    buttonVariant === "icon" ? (
      <Tooltip label={tooltipLabel} disabled={disabled}>
        <ActionIcon
          size="sm"
          variant="subtle"
          disabled={disabled}
          onClick={() => setOpened(!opened)}
        >
          <IconPlus size="1rem" />
        </ActionIcon>
      </Tooltip>
    ) : (
      <Button
        size="xs"
        variant="light"
        leftSection={<IconPlus size="0.875rem" />}
        disabled={disabled}
        onClick={() => setOpened(!opened)}
        fullWidth={fullWidth}
      >
        {buttonLabel}
      </Button>
    );

  return (
    <Popover
      opened={opened}
      onChange={handleOpenChange}
      position="bottom-start"
      width={260}
      shadow="md"
    >
      <Popover.Target>{trigger}</Popover.Target>

      <Popover.Dropdown p={0}>
        <Box
          p="xs"
          style={{
            borderBottom: "1px solid var(--mantine-color-default-border)",
          }}
        >
          <TextInput
            placeholder="Search components..."
            size="xs"
            leftSection={<IconSearch size="0.875rem" />}
            value={search}
            onChange={handleSearchChange}
            autoFocus
          />
        </Box>

        <ScrollArea.Autosize mah={400}>
          <Stack gap={2} p="xs">
            {categoryList}
          </Stack>
        </ScrollArea.Autosize>

        {/* Secondary panel for components */}
        {activeCategory && activeCategoryComponents.length > 0 && (
          <Paper
            shadow="md"
            p={0}
            withBorder
            onMouseDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
            style={{
              position: "absolute",
              top: 0,
              left: "100%",
              marginLeft: 4,
              width: 240,
            }}
          >
            <ScrollArea.Autosize mah={400}>
              <Stack gap={2} p="xs">
                {componentList}
              </Stack>
            </ScrollArea.Autosize>
          </Paper>
        )}
      </Popover.Dropdown>
    </Popover>
  );
}

// Memoized category button
interface CategoryButtonProps {
  category: string;
  isActive: boolean;
  onHover: (category: string) => void;
}

const CategoryButton = React.memo(function CategoryButton({
  category,
  isActive,
  onHover,
}: CategoryButtonProps) {
  const iconElement = useMemo(
    () =>
      React.createElement(getCategoryIcon(category), {
        size: "0.75rem",
      }),
    [category]
  );

  return (
    <Button
      variant={isActive ? "light" : "subtle"}
      size="xs"
      fullWidth
      justify="space-between"
      rightSection={
        <ThemeIcon size="xs" variant="transparent">
          <IconChevronRight size="0.75rem" />
        </ThemeIcon>
      }
      leftSection={
        <ThemeIcon size="sm" variant="transparent">
          {iconElement}
        </ThemeIcon>
      }
      onMouseEnter={() => onHover(category)}
    >
      {category}
    </Button>
  );
});

// Memoized component button
interface ComponentButtonProps {
  component: string;
  onSelect: (type: string) => void;
}

const ComponentButton = React.memo(function ComponentButton({
  component,
  onSelect,
}: ComponentButtonProps) {
  const iconElement = useMemo(
    () =>
      React.createElement(getComponentIcon(component), {
        size: "0.75rem",
      }),
    [component]
  );

  return (
    <Button
      variant="subtle"
      size="xs"
      fullWidth
      justify="space-between"
      leftSection={
        <ThemeIcon size="sm" variant="transparent">
          {iconElement}
        </ThemeIcon>
      }
      rightSection={
        <ThemeIcon size="xs" variant="transparent">
          <IconPlus size="0.75rem" />
        </ThemeIcon>
      }
      onClick={() => onSelect(component)}
    >
      {component}
    </Button>
  );
});
