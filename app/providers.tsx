"use client";

import { useEffect, type ReactNode } from "react";
import { AuthGate } from "@/components/auth";
import { FeedbackProvider } from "@/components/ui/sheet";

export function Providers({ children }: { children: ReactNode }) {
  useEffect(() => {
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);
  return (
    <FeedbackProvider>
      <AuthGate>{children}</AuthGate>
    </FeedbackProvider>
  );
}
