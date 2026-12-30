"use client";

import { useEffect } from "react";
import { preloadPageData, startIdlePrefetch } from "@utils/page-data-preload";

export default function PageDataPreloader(): null {
  useEffect(() => {
    const cancelPrefetch = startIdlePrefetch();

    const handleIntent = (event: Event) => {
      if (!(event.target instanceof Element)) return;
      const anchor = event.target.closest("a");
      if (!anchor) return;

      const url = new URL(anchor.href, window.location.href);
      if (url.origin === window.location.origin) {
        preloadPageData(url.pathname);
      }
    };

    document.addEventListener("mouseover", handleIntent, { passive: true });
    document.addEventListener("focusin", handleIntent, { passive: true });

    return () => {
      cancelPrefetch();
      document.removeEventListener("mouseover", handleIntent);
      document.removeEventListener("focusin", handleIntent);
    };
  }, []);

  return null;
}
