"use client";

import { useEffect, useLayoutEffect, useState, type ReactNode } from "react";
import { loadLocale, preferredLocale, useLocale } from "@/lib/i18n";

export default function LocaleGate({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [locale] = useLocale();

  // Only gate startup. Unmounting the editor on a later switch loses drafts.
  useEffect(() => {
    const finish = () => setReady(true);
    void loadLocale(preferredLocale()).then(finish, finish);
  }, []);

  useLayoutEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  return ready ? children : <progress />;
}
