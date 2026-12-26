"use client";

import { useEffect, useState, type ReactNode } from "react";
import { AuthGate } from "@/components/auth";
import { FeedbackProvider } from "@/components/ui/sheet";
import { isNative, restoreNativeStorage, setupNativeChrome } from "@/lib/native";

export function Providers({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (isNative()) {
      // The app shell serves files from the device, so no service worker is needed.
      restoreNativeStorage().finally(() => {
        setReady(true);
        void setupNativeChrome();
      });
      return;
    }
    setReady(true);
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);
  if (!ready) return null;
  return (
    <FeedbackProvider>
      <AuthGate>{children}</AuthGate>
    </FeedbackProvider>
  );
}
