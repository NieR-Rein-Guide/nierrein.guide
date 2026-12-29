"use client";

import NProgress from "nprogress";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef, type JSX } from "react";

export default function Progress(): JSX.Element {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const timeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const start = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey ||
        !(event.target instanceof Element)
      ) {
        return;
      }

      const anchor = event.target.closest("a");
      if (!anchor || anchor.target === "_blank" || anchor.hasAttribute("download")) {
        return;
      }

      const url = new URL(anchor.href, window.location.href);
      if (
        url.origin !== window.location.origin ||
        (url.pathname === window.location.pathname &&
          url.search === window.location.search)
      ) {
        return;
      }

      timeout.current = setTimeout(() => NProgress.start(), 100);
    };

    document.addEventListener("click", start, { passive: true });
    return () => {
      document.removeEventListener("click", start);
      if (timeout.current) clearTimeout(timeout.current);
    };
  }, []);

  useEffect(() => {
    if (timeout.current) clearTimeout(timeout.current);
    NProgress.done();
  }, [pathname, searchParams]);

  return <></>;
}
