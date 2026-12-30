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
): Promise<Database> {
  if (database !== "dump" || skipRegion) return database;
  try {
    const store = await cookies();
    if (store.get("region")?.value === "JP") return "dumpJp";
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
 * Read from Prisma without Next.js cache. The "use cache" directive was
 * removed because Next.js 16 cache serialization cannot handle Prisma 7
 * result objects (caused RangeError: Maximum call stack size exceeded).
 * TODO: re-introduce caching once queries are optimized (batched, selected).
 */
export async function cachedPrismaRead<T = any>(
  database: Database,
  model: string,
  operation: ReadOperation,
  args?: unknown,
  skipRegion = false,
): Promise<T> {
  const resolved = await resolveRegionDatabase(database, skipRegion);
  const result = await cachedQuery(
    resolved,
    model,
    operation,
    JSON.stringify(args),
  );
  return result as T;
}
