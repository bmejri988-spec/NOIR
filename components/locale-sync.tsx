"use client";

import { useEffect } from "react";

interface LocaleSyncProps {
  locale: string;
}

export function LocaleSync({ locale }: LocaleSyncProps) {
  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = locale;
    }
  }, [locale]);

  return null;
}
