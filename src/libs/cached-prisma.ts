import "server-only";
import { cacheLife } from "next/cache";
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

async function readPrismaCached(
  database: Database,
  model: string,
  operation: ReadOperation,
  args?: unknown,
): Promise<unknown> {
  "use cache";
  cacheLife("default");

  const client = prisma[database] as any;
  const result = await client[model][operation](args);
  return normalizeCacheValue(result);
}

/**
 * Cache one Prisma read using its database, model, operation, and arguments as
 * the cache key. Mutations and explicitly uncached reads must keep using the
 * raw client from @libs/prisma. The clone keeps caller-side mutations from
 * changing shared cached objects.
 */
export async function cachedPrismaRead<T = any>(
  database: Database,
  model: string,
  operation: ReadOperation,
  args?: unknown,
): Promise<T> {
  const result = await readPrismaCached(database, model, operation, args);
  return structuredClone(result) as T;
}
