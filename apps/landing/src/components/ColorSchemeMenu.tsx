/**
 * Color Scheme Menu
 * 
 * Uses the shared ColorSchemeMenu component with default English translations
 * and hotkey enabled (Cmd/Ctrl + J).
 */

import { ColorSchemeMenu as SharedColorSchemeMenu } from "@overcore/shared";

export function ColorSchemeMenu() {
  return <SharedColorSchemeMenu enableHotkey />;
}
