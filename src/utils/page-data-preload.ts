"use client";

import { preload } from "swr";
import { useSettingsStore } from "@store/settings";
import { usePrefetchStore } from "@store/prefetch";
import { getRegionSWRKey, regionSWRFetcher } from "@hooks/useRegionSWR";

const ROUTE_API_MAP: Array<[route: string, api: string]> = [
  ["/characters", "/api/characters"],
  ["/weapons", "/api/weapons-page"],
  ["/tierlists", "/api/tierlists-page"],
  ["/database/abilities", "/api/abilities"],
  ["/database/debris", "/api/debris"],
  ["/database/companions", "/api/companions"],
  ["/database/emblems", "/api/emblems"],
  ["/tools/loadout-builder", "/api/loadout-builder"],
  ["/tools/summons-recap", "/api/summons-recap"],
  ["/tools/tierlist-builder/costumes", "/api/tierlist-builder/costumes"],
  ["/tools/tierlist-builder/weapons", "/api/tierlist-builder/weapons"],
];

const PRIMARY_API_ROUTES = ROUTE_API_MAP.slice(0, 3).map(([, api]) => api);

const ALL_API_ROUTES = ROUTE_API_MAP.map(([, api]) => api);

const preloadedKeys = new Set<string>();

export function preloadPageData(pathname: string): void {
  const match = ROUTE_API_MAP.find(
    ([route]) => pathname === route || pathname.startsWith(`${route}/`),
  );
  if (!match) return;

  const region = useSettingsStore.getState().region;
  const key = getRegionSWRKey(match[1], region);
  if (preloadedKeys.has(key)) return;

  preloadedKeys.add(key);
  preload(key, regionSWRFetcher).catch(() => {
    preloadedKeys.delete(key);
  });
}

export function startIdlePrefetch(): () => void {
  let cancelled = false;
  let idleId: number | undefined;
  let timeoutId: ReturnType<typeof setTimeout> | undefined;

  const queue = [...ALL_API_ROUTES];
  const primary = new Set(PRIMARY_API_ROUTES);

  usePrefetchStore.getState().start(queue.length);

  const schedule = () => {
    if (cancelled) return;
    if (typeof window.requestIdleCallback === "function") {
      idleId = window.requestIdleCallback(step);
    } else {
      timeoutId = setTimeout(step, 1500);
    }
  };

  const step = () => {
    if (cancelled) return;
    const api = queue.shift();
    if (!api) return;

    const region = useSettingsStore.getState().region;
    const key = getRegionSWRKey(api, region);
    const onSettled = () => {
      if (!cancelled) usePrefetchStore.getState().step();
    };

    if (primary.has(api)) {
      preload(key, regionSWRFetcher)
        .catch(() => {})
        .finally(onSettled);
    } else {
      regionSWRFetcher(key)
        .catch(() => {})
        .finally(onSettled);
    }
    schedule();
  };

  schedule();

  return () => {
    cancelled = true;
    if (idleId !== undefined) window.cancelIdleCallback?.(idleId);
    if (timeoutId !== undefined) clearTimeout(timeoutId);
    usePrefetchStore.getState().stop();
  };
}
