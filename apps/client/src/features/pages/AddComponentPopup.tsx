/**
 * Add Component Popup
 *
 * Popup for selecting a Mantine component to add to the page.
 * Shows categories with hover/click to reveal components in secondary popup.
 */

import {
  ActionIcon,
  Box,
  Button,
  Popover,
  ScrollArea,
  Stack,
  Text,
  TextInput,
  ThemeIcon,
  Tooltip,
} from "@mantine/core";
import { IconChevronRight, IconPlus, IconSearch } from "@tabler/icons-react";
import { useState, useMemo, useCallback, useRef, useEffect } from "react";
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
  const [categoryLocked, setCategoryLocked] = useState(false);
  const categoryRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const secondaryPopupRef = useRef<HTMLDivElement | null>(null);
  const [categoryPosition, setCategoryPosition] = useState<{
    top: number;
    left: number;
    width: number;
  } | null>(null);

  // Reset state when popup closes
  useEffect(() => {
    if (!opened) {
      setSearch("");
      setActiveCategory(null);
      setCategoryLocked(false);
    }
  }, [opened]);

  // Filter categories based on search
  const filteredCategories = useMemo(() => {
    if (!search.trim()) {
      return componentCategories;
    }

    const searchLower = search.toLowerCase();
    const result: Record<string, readonly string[]> = {};

    for (const [category, components] of Object.entries(componentCategories)) {
      // Include category if name matches
      if (category.toLowerCase().includes(searchLower)) {
        result[category] = components;
        continue;
      }
      // Or if any component matches
      const filtered = components.filter((comp) =>
        comp.toLowerCase().includes(searchLower)
      );
      if (filtered.length > 0) {
        result[category] = filtered;
      }
    }

    return result;
  }, [search]);

  const handleSelect = useCallback(
    (type: string) => {
      onSelect(type);
      setOpened(false);
    },
    [onSelect]
  );

  const handleCategoryHover = useCallback(
    (category: string) => {
      if (categoryLocked) return;
      setActiveCategory(category);
      const ref = categoryRefs.current[category];
      if (ref) {
        const rect = ref.getBoundingClientRect();
        setCategoryPosition({
          top: rect.top,
          left: rect.right + 4,
          width: 240,
        });
      }
    },
    [categoryLocked]
  );

  const handleCategoryClick = useCallback(
    (category: string, e: React.MouseEvent) => {
      e.stopPropagation();
      // Lock or unlock the category
      if (categoryLocked && activeCategory === category) {
        setCategoryLocked(false);
        setActiveCategory(null);
      } else {
        setActiveCategory(category);
        setCategoryLocked(true);
        const ref = categoryRefs.current[category];
        if (ref) {
          const rect = ref.getBoundingClientRect();
          setCategoryPosition({
            top: rect.top,
            left: rect.right + 4,
            width: 240,
          });
        }
      }
    },
    [categoryLocked, activeCategory]
  );

  // Keep track if mouse is over secondary popup
  const isOverSecondaryRef = useRef(false);

  const handleCategoryLeave = useCallback(() => {
    if (categoryLocked) return;
    // Delay hiding to allow moving to the component popup
    setTimeout(() => {
      if (!categoryLocked && !isOverSecondaryRef.current) {
        setActiveCategory(null);
      }
    }, 100);
  }, [categoryLocked]);

  const trigger =
    buttonVariant === "icon" ? (
      <Tooltip label={tooltipLabel} disabled={disabled}>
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
        {buttonLabel}
      </Button>
    );

  // Get components for active category (filtered if search is active)
  const activeCategoryComponents = useMemo(() => {
    if (!activeCategory) return [];
    const categories = filteredCategories as Record<string, readonly string[]>;
    const components = categories[activeCategory];
    return components ? [...components] : [];
  }, [activeCategory, filteredCategories]);

  return (
    <Popover
      opened={opened}
      onChange={setOpened}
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
            onChange={(e) => {
              setSearch(e.currentTarget.value);
              // Reset category lock when searching
              setCategoryLocked(false);
              setActiveCategory(null);
            }}
            autoFocus
          />
        </Box>

        <ScrollArea.Autosize mah={400}>
          <Stack gap={2} p="xs">
            {Object.entries(filteredCategories).map(([category]) => {
              const CategoryIcon = getCategoryIcon(category);
              const isActive = activeCategory === category;

              return (
                <Button
                  key={category}
                  ref={(el) => {
                    categoryRefs.current[category] = el;
                  }}
                  variant="subtle"
                  color={isActive ? "blue" : "gray"}
                  size="xs"
                  fullWidth
                  justify="space-between"
                  rightSection={
                    <ThemeIcon size="xs" variant="transparent" color="gray">
                      <IconChevronRight size="0.75rem" />
                    </ThemeIcon>
                  }
                  leftSection={
                    <ThemeIcon size="sm" variant="transparent" color="gray">
                      <CategoryIcon size="0.75rem" />
                    </ThemeIcon>
                  }
                  onMouseEnter={() => handleCategoryHover(category)}
                  onMouseLeave={handleCategoryLeave}
                  onClick={(e) => handleCategoryClick(category, e)}
                >
                  {category}
                </Button>
              );
            })}

            {Object.keys(filteredCategories).length === 0 && (
              <Text size="sm" c="dimmed" ta="center" py="md">
                No components found
              </Text>
            )}
          </Stack>
        </ScrollArea.Autosize>

        {/* Secondary popup for components - rendered inside the dropdown */}
        {activeCategory && categoryPosition && (
          <Box
            ref={secondaryPopupRef}
            onMouseEnter={() => {
              isOverSecondaryRef.current = true;
            }}
            onMouseLeave={() => {
              isOverSecondaryRef.current = false;
              if (!categoryLocked) {
                setActiveCategory(null);
              }
            }}
            style={{
              position: "fixed",
              top: Math.min(categoryPosition.top, window.innerHeight - 300),
              left: categoryPosition.left,
              width: categoryPosition.width,
              backgroundColor: "var(--mantine-color-body)",
              border: "1px solid var(--mantine-color-default-border)",
              borderRadius: "var(--mantine-radius-md)",
              boxShadow: "var(--mantine-shadow-md)",
              zIndex: 1001,
              maxHeight: 300,
              overflow: "auto",
            }}
          >
            <Stack gap={2} p="xs">
              {activeCategoryComponents.map((comp) => {
                const CompIcon = getComponentIcon(comp);

                return (
                  <Button
                    key={comp}
                    variant="subtle"
                    color="gray"
                    size="xs"
                    fullWidth
                    justify="space-between"
                    leftSection={
                      <ThemeIcon size="sm" variant="transparent">
                        <CompIcon size="0.75rem" />
                      </ThemeIcon>
                    }
                    rightSection={
                      <ThemeIcon size="xs" variant="transparent" color="blue">
                        <IconPlus size="0.75rem" />
                      </ThemeIcon>
                    }
                    onClick={() => handleSelect(comp)}
                  >
                    {comp}
                  </Button>
                );
              })}
            </Stack>
          </Box>
        )}
      </Popover.Dropdown>
    </Popover>
  );
}
