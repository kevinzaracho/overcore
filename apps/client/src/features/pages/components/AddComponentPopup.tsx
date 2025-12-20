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
  Divider,
  Paper,
  Popover,
  ScrollArea,
  Stack,
  Text,
  TextInput,
  ThemeIcon,
  Tooltip,
} from "@mantine/core";
import { IconChevronLeft, IconChevronRight, IconPlus, IconSearch } from "@tabler/icons-react";
import React, { useState, useMemo, useCallback } from "react";
import { useTranslation } from "react-i18next";
import fuzzysort from "fuzzysort";
import { componentCategories } from "../mantine-components";
import { getComponentIcon, getCategoryIcon } from "../component-icons";

interface AddComponentPopupProps {
  onSelect: (type: string) => void;
  disabled?: boolean;
  buttonVariant?: "icon" | "button";
  buttonLabel?: string;
  tooltipLabel?: string;
  fullWidth?: boolean;
  /** Position of the submenu panel. Use "left" when in the aside/inspector */
  submenuPosition?: "left" | "right";
}

export function AddComponentPopup({
  onSelect,
  disabled = false,
  buttonVariant = "icon",
  buttonLabel,
  tooltipLabel,
  fullWidth = false,
  submenuPosition = "right",
}: AddComponentPopupProps) {
  const { t } = useTranslation("pages");
  const [opened, setOpened] = useState(false);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  const effectiveButtonLabel = buttonLabel ?? t("addComponent");
  const effectiveTooltipLabel = tooltipLabel ?? t("addComponent");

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

  // Filter categories based on search using fuzzysort
  const filteredCategories = useMemo(() => {
    if (!search.trim()) {
      return componentCategories;
    }

    const result: Record<string, readonly string[]> = {};

    for (const [category, components] of Object.entries(componentCategories)) {
      // Check if category matches using fuzzysort
      const categoryMatch = fuzzysort.single(search, category);
      if (categoryMatch && categoryMatch.score > 0.3) {
        result[category] = components;
        continue;
      }

      // Filter components using fuzzysort
      const componentResults = fuzzysort.go(search, [...components], {
        threshold: 0.3,
      });
      
      if (componentResults.length > 0) {
        result[category] = componentResults.map((r) => r.target);
      }
    }

    return result;
  }, [search]);

  // Check if we're in search mode
  const isSearching = search.trim().length > 0;

  // Get components for active category
  const activeCategoryComponents = useMemo(() => {
    if (!activeCategory) return [];
    const categories = filteredCategories as Record<string, readonly string[]>;
    const components = categories[activeCategory];
    return components ? [...components] : [];
  }, [activeCategory, filteredCategories]);

  // Flat list of components grouped by category (for search mode)
  const flatSearchResults = useMemo(() => {
    if (!isSearching) return null;
    
    const entries = Object.entries(filteredCategories);
    if (entries.length === 0) return [];
    
    return entries.map(([category, components]) => ({
      category,
      components: [...components],
    }));
  }, [isSearching, filteredCategories]);

  // Memoize category list (only used when not searching)
  const categoryList = useMemo(() => {
    if (isSearching) return null;
    
    const entries = Object.entries(filteredCategories);

    if (entries.length === 0) {
      return (
        <Text size="sm" c="dimmed" ta="center" py="md">
          {t("noComponentsFound")}
        </Text>
      );
    }

    return entries.map(([category]) => (
      <CategoryButton
        key={category}
        category={category}
        isActive={activeCategory === category}
        onHover={setActiveCategory}
        submenuPosition={submenuPosition}
      />
    ));
  }, [filteredCategories, activeCategory, submenuPosition, t, isSearching]);

  // Memoize component list
  const componentList = useMemo(() => {
    return activeCategoryComponents.map((comp) => (
      <ComponentButton key={comp} component={comp} onSelect={handleSelect} />
    ));
  }, [activeCategoryComponents, handleSelect]);

  const trigger =
    buttonVariant === "icon" ? (
      <Tooltip label={effectiveTooltipLabel} disabled={disabled}>
        <ActionIcon
          size="md"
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
        {effectiveButtonLabel}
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
            placeholder={t("searchComponents")}
            size="xs"
            leftSection={<IconSearch size="0.875rem" />}
            value={search}
            onChange={handleSearchChange}
            autoFocus
          />
        </Box>

        <ScrollArea.Autosize mah={400}>
          <Stack gap={2} p="xs">
            {/* Search mode: flat list with category dividers */}
            {isSearching ? (
              flatSearchResults && flatSearchResults.length > 0 ? (
                flatSearchResults.map(({ category, components }) => (
                  <Stack key={category} gap={2}>
                    <Divider
                      label={category}
                      labelPosition="left"
                      styles={{
                        label: { fontSize: "var(--mantine-font-size-xs)", fontWeight: 500 },
                      }}
                    />
                    {components.map((comp) => (
                      <ComponentButton key={comp} component={comp} onSelect={handleSelect} />
                    ))}
                  </Stack>
                ))
              ) : (
                <Text size="sm" c="dimmed" ta="center" py="md">
                  {t("noComponentsFound")}
                </Text>
              )
            ) : (
              /* Normal mode: category list with hover submenu */
              categoryList
            )}
          </Stack>
        </ScrollArea.Autosize>

        {/* Secondary panel for components (only when not searching) */}
        {!isSearching && activeCategory && activeCategoryComponents.length > 0 && (
          <Paper
            shadow="md"
            p={0}
            withBorder
            onMouseDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
            style={{
              position: "absolute",
              top: 0,
              ...(submenuPosition === "left" 
                ? { right: "100%", marginRight: 4 }
                : { left: "100%", marginLeft: 4 }
              ),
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
  submenuPosition: "left" | "right";
}

const CategoryButton = React.memo(function CategoryButton({
  category,
  isActive,
  onHover,
  submenuPosition,
}: CategoryButtonProps) {
  const iconElement = useMemo(
    () =>
      React.createElement(getCategoryIcon(category), {
        size: "0.75rem",
      }),
    [category]
  );

  const ChevronIcon = submenuPosition === "left" ? IconChevronLeft : IconChevronRight;

  return (
    <Button
      variant={isActive ? "light" : "subtle"}
      size="xs"
      fullWidth
      justify="space-between"
      leftSection={
        submenuPosition === "left" ? (
          <ThemeIcon size="xs" variant="transparent">
            <ChevronIcon size="0.75rem" />
          </ThemeIcon>
        ) : (
          <ThemeIcon size="sm" variant="transparent">
            {iconElement}
          </ThemeIcon>
        )
      }
      rightSection={
        submenuPosition === "left" ? (
          <ThemeIcon size="sm" variant="transparent">
            {iconElement}
          </ThemeIcon>
        ) : (
          <ThemeIcon size="xs" variant="transparent">
            <ChevronIcon size="0.75rem" />
          </ThemeIcon>
        )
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
