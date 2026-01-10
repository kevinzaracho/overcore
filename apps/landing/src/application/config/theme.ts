/**
 * Main App Theme Configuration
 * 
 * Creates the app-level Mantine theme configuration.
 */

import { createTheme } from "@mantine/core";

/**
 * Default app theme - used for the app shell (header/footer)
 * Individual playground previews have their own themes
 */
export const appTheme = createTheme({
  // Using Nunito as the main font for landing
  fontFamily: "'Nunito', sans-serif",
  headings: {
    fontFamily: "'Nunito', sans-serif",
  },
  // Primary color for the landing page itself
  primaryColor: "blue",
  // Enable auto color scheme
  autoContrast: true,
});
