/**
 * I18n Provider Component
 * 
 * Wraps the app with i18next and handles async loading.
 */

import type { ReactNode } from "react";
import { Suspense, useEffect, useSyncExternalStore } from "react";
import { I18nextProvider } from "react-i18next";
import i18n from "@/shared/lib/i18n";

interface I18nProviderProps {
  children: ReactNode;
}

// External store for i18n initialization state
function subscribeToI18n(callback: () => void) {
  i18n.on("initialized", callback);
  return () => {
    i18n.off("initialized", callback);
  };
}

function getI18nSnapshot() {
  return i18n.isInitialized;
}

/**
 * Simple fallback without Mantine dependencies
 * This renders before MantineProvider is available
 */
function SimpleFallback() {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        height: "100vh",
        width: "100vw",
      }}
    >
      <div
        style={{
          width: 40,
          height: 40,
          border: "3px solid #e9ecef",
          borderTopColor: "#228be6",
          borderRadius: "50%",
          animation: "spin 0.8s linear infinite",
        }}
      />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

/**
 * Provider that wraps the app with i18next and handles async loading
 */
export function I18nProvider({ children }: I18nProviderProps) {
  const isReady = useSyncExternalStore(subscribeToI18n, getI18nSnapshot);

  useEffect(() => {
    if (isReady) {
      document.documentElement.lang = i18n.language;
    }
  }, [isReady]);

  if (!isReady) {
    return <SimpleFallback />;
  }

  return (
    <I18nextProvider i18n={i18n}>
      <Suspense fallback={<SimpleFallback />}>
        {children}
      </Suspense>
    </I18nextProvider>
  );
}
