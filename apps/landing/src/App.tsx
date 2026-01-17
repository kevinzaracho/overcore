/**
 * App Entry Point
 * 
 * Follows Feature-Sliced Design architecture.
 * Composes the app using FSD layers.
 */

import { BrowserRouter, Routes, Route } from "react-router";
import { AppProviders } from "@/application";
import { LandingPage, ReviewPage } from "@/pages";

export function App() {
  return (
    <BrowserRouter>
      <AppProviders>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/review" element={<ReviewPage />} />
        </Routes>
      </AppProviders>
    </BrowserRouter>
  );
}
