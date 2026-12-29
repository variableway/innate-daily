"use client";

import { useEffect } from "react";

/** Marks the same-origin demo as safe for parent-driven DOM enhancement. */
export function DemoHydrationReady() {
  useEffect(() => {
    document.documentElement.dataset.miraHydrated = "true";
    return () => { delete document.documentElement.dataset.miraHydrated; };
  }, []);
  return null;
}
