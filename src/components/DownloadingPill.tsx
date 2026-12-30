"use client";

import { usePrefetchStore } from "@store/prefetch";
import type { JSX } from "react";

export default function DownloadingPill(): JSX.Element | null {
  const total = usePrefetchStore((state) => state.total);
  const completed = usePrefetchStore((state) => state.completed);
  const running = usePrefetchStore((state) => state.running);

  if (!running || total === 0) return null;

  const percent = Math.round((completed / total) * 100);

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed bottom-4 right-4 z-40 flex items-center gap-x-3 rounded-full border border-beige/30 bg-grey-dark/95 py-2 pl-4 pr-3 shadow-lg"
    >
      <span className="text-sm text-beige">Downloading</span>
      <div className="h-1.5 w-24 overflow-hidden rounded-full bg-beige/20">
        <div
          className="h-full rounded-full bg-beige transition-all duration-300"
          style={{ width: `${percent}%` }}
        />
      </div>
      <span className="text-xs tabular-nums text-beige-inactive">
        {completed}/{total} downloaded
      </span>
    </div>
  );
}
