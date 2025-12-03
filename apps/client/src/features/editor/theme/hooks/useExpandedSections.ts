import { useState } from "react";
import { ThemeSection, ALL_THEME_SECTIONS } from "../types";

/**
 * Hook to manage expanded/collapsed state of theme sections.
 * This is stored locally in component state since it's UI state,
 * not theme data that needs server persistence.
 */
export function useExpandedSections() {
  const [expandedSections, setExpandedSections] = useState<ThemeSection[]>([]);

  const toggleSection = (section: ThemeSection) => {
    setExpandedSections((prev) =>
      prev.includes(section)
        ? prev.filter((s) => s !== section)
        : [...prev, section]
    );
  };

  const expandAll = () => {
    setExpandedSections([...ALL_THEME_SECTIONS]);
  };

  const collapseAll = () => {
    setExpandedSections([]);
  };

  const isExpanded = (section: ThemeSection) =>
    expandedSections.includes(section);

  return {
    expandedSections,
    setExpandedSections,
    toggleSection,
    expandAll,
    collapseAll,
    isExpanded,
  };
}
