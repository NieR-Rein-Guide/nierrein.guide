"use client";

import localforage from "localforage";

const CACHE_VERSION = 1;

const WEEK = 7 * 24 * 60 * 60 * 1000;

const TTL_BY_PREFIX: Array<[prefix: string, ttl: number]> = [
  ["/api/tierlists-page", 5 * 60 * 1000],
];

const DEFAULT_TTL = WEEK;

interface CacheEntry {
  data: unknown;
  timestamp: number;
}

let store: ReturnType<typeof localforage.createInstance> | null = null;

function getStore(): ReturnType<typeof localforage.createInstance> | null {
  if (typeof window === "undefined") return null;
  if (!store) {
    store = localforage.createInstance({
      name: "nierrein-guide",
      storeName: "api_cache",
      description: "Persistent cache for API responses",
    });
  }
  return store;
}

export function getCacheTTL(url: string): number {
  const match = TTL_BY_PREFIX.find(([prefix]) => url.startsWith(prefix));
  return match ? match[1] : DEFAULT_TTL;
}

function versionedKey(key: string): string {
  return `v${CACHE_VERSION}:${key}`;
}

export async function readApiCache(key: string): Promise<CacheEntry | null> {
  const instance = getStore();
  if (!instance) return null;
  try {
    return (await instance.getItem<CacheEntry>(versionedKey(key))) ?? null;
  } catch {
    return null;
  }
}

export async function writeApiCache(
  key: string,
  data: unknown,
): Promise<void> {
  const instance = getStore();
  if (!instance) return;
  try {
    const entry: CacheEntry = { data, timestamp: Date.now() };
    await instance.setItem(versionedKey(key), entry);
  } catch {}
}

export async function clearApiCache(): Promise<void> {
  const instance = getStore();
  if (!instance) return;
  try {
    await instance.clear();
  } catch {}
}

export async function invalidateApiCache(prefix: string): Promise<void> {
  const instance = getStore();
  if (!instance) return;
  try {
    const versionPrefix = `v${CACHE_VERSION}:`;
    const keys = await instance.keys();
    await Promise.all(
      keys
        .filter(
          (key) =>
            key.startsWith(versionPrefix) &&
            key.slice(versionPrefix.length).startsWith(prefix),
        )
        .map((key) => instance.removeItem(key)),
    );
  } catch {}
}
