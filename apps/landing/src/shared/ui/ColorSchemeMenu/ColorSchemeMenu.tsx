/**
 * Color Scheme Menu
 * 
 * Uses the shared ColorSchemeMenu component with default English translations
 * and hotkey enabled (Cmd/Ctrl + J).
 */

import { ColorSchemeMenu as SharedColorSchemeMenu } from "@overcore/shared";

export interface ColorSchemeMenuProps {
  disableHotkey?: boolean;
  /** Color of the icon (e.g., "white" for transparent headers) */
  iconColor?: string;
}

export function ColorSchemeMenu({ disableHotkey, iconColor }: ColorSchemeMenuProps = {}) {
  return <SharedColorSchemeMenu enableHotkey={!disableHotkey} iconColor={iconColor} />;
}
