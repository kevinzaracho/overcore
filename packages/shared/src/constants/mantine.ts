/**
 * Serializable version of Mantine's DEFAULT_THEME.
 * Excludes functions and non-serializable properties for safe JSON serialization.
 */
import { DEFAULT_THEME } from "@mantine/core";

const {
  activeClassName: _activeClassName,
  focusClassName: _focusClassName,
  other: _other,
  components: _components,
  variantColorResolver: _variantColorResolver,
  ...DEFAULT_THEME_SERIALIZABLE
} = DEFAULT_THEME;

export { DEFAULT_THEME_SERIALIZABLE };
