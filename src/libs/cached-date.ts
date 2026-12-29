import "server-only";
import { connection } from "next/server";

/** Return the current server date. Cache removed — see cached-prisma.ts. */
export async function getCachedCurrentDate(): Promise<Date> {
  await connection();
  return new Date();
}
