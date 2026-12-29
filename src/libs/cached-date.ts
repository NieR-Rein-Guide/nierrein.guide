import "server-only";
import { cacheLife } from "next/cache";

async function getCurrentDateCached(): Promise<Date> {
  "use cache";
  cacheLife("default");

  return new Date();
}

/** Return a cloned, briefly cached clock value for server data access. */
export async function getCachedCurrentDate(): Promise<Date> {
  return new Date(await getCurrentDateCached());
}
