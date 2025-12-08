import { ReactNode, Suspense, useEffect, useSyncExternalStore } from "react";
import { I18nextProvider } from "react-i18next";
import { Loader, Center } from "@mantine/core";
import i18n from "@lib/i18n";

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
    return (
      <Center h="100vh" w="100vw">
        <Loader size="lg" />
      </Center>
    );
  }

  return (
    <I18nextProvider i18n={i18n}>
      <Suspense
        fallback={
          <Center h="100vh" w="100vw">
            <Loader size="lg" />
          </Center>
        }
      >
        {children}
      </Suspense>
    </I18nextProvider>
  );
}

export default I18nProvider;
