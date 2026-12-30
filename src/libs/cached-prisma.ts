import "server-only";
import { cookies } from "next/headers";
import { cache } from "react";
import prisma from "./prisma";

type Database = keyof typeof prisma;
type ReadOperation =
  | "findMany"
  | "findFirst"
  | "findUnique"
  | "findFirstOrThrow"
  | "findUniqueOrThrow"
  | "count"
  | "aggregate"
  | "groupBy";

export function normalizeCacheValue(value: unknown): unknown {
  if (value === null || typeof value === "undefined") return value;
  if (typeof value === "bigint") return value.toString();
  if (typeof value !== "object" || value instanceof Date) return value;
  if (Array.isArray(value)) return value.map(normalizeCacheValue);

  const prototype = Object.getPrototypeOf(value);
  if (prototype !== Object.prototype && prototype !== null) {
    const toJSON = (value as { toJSON?: () => unknown }).toJSON;
    if (typeof toJSON === "function") {
      return normalizeCacheValue(toJSON.call(value));
    }
  }

  return Object.fromEntries(
    Object.entries(value).map(([key, nested]) => [
      key,
      normalizeCacheValue(nested),
    ]),
  );
}

async function resolveRegionDatabase(
  database: Database,
  skipRegion = false,
  regionOverride?: "GLOBAL" | "JP",
): Promise<Database> {
  if (database !== "dump" || skipRegion) return database;
  const jpAvailable = prisma.dumpJp !== undefined;
  if (regionOverride) {
    if (regionOverride === "JP") return jpAvailable ? "dumpJp" : "dump";
    return "dump";
  }
  try {
    const store = await cookies();
    if (store.get("region")?.value === "JP" && jpAvailable) return "dumpJp";
  } catch {
    // During prerendering, cookies() rejects — fall back to the default database.
  }
  return database;
}

/**
 * Per-request deduplication via React.cache: identical queries (same
 * database, model, operation and serialized args) issued during a single
 * request render only hit the database once. Args are serialized to a
 * string because cache keys are compared with Object.is. Region
 * resolution reads cookies, so it stays outside this cached function.
 */
const cachedQuery = cache(
  async (
    database: Database,
    model: string,
    operation: ReadOperation,
    argsJson: string | undefined,
  ): Promise<unknown> => {
    const client = prisma[database] as any;
    const args = argsJson ? JSON.parse(argsJson) : undefined;
    const result = await client[model][operation](args);
    return normalizeCacheValue(result);
  },
);

/**
 * Read from Prisma with per-request deduplication via React.cache.
 * Identical queries issued during a single request render only hit the
 * database once. Results are normalized to plain JSON-serializable objects.
 *
 * Cross-request caching is handled at the API route level via Cache-Control
 * headers (s-maxage + stale-while-revalidate) since Next.js 16 "use cache"
 * cannot serialize Prisma 7 result objects.
 */
export async function cachedPrismaRead<T = any>(
  database: Database,
  model: string,
  operation: ReadOperation,
  args?: unknown,
  skipRegion = false,
  regionOverride?: "GLOBAL" | "JP",
): Promise<T> {
  const resolved = await resolveRegionDatabase(database, skipRegion, regionOverride);
  const result = await cachedQuery(
    resolved,
    model,
    operation,
    JSON.stringify(args),
  );
  return result as T;
}
