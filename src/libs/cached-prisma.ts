import "server-only";
import { cookies } from "next/headers";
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

function normalizeCacheValue(value: unknown): unknown {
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
  const store = await cookies();
  if (store.get("region")?.value === "JP") return "dumpJp";
  return database;
}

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
  const client = prisma[resolved] as any;
  const result = await client[model][operation](args);
  return normalizeCacheValue(result) as T;
}
