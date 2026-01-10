/**
 * App Entry Point
 * 
 * Follows Feature-Sliced Design architecture.
 * Composes the app using FSD layers.
 */

import { AppProviders } from "@/application";
import { LandingPage } from "@/pages";

export function App() {
  return (
    <AppProviders>
      <LandingPage />
    </AppProviders>
  );
}
