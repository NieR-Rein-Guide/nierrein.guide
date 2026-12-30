import "server-only";
import { io } from "next/cache";

/** Return the current server date. Cache removed — see cached-prisma.ts. */
export async function getCachedCurrentDate(): Promise<Date> {
  await io();
  return new Date();
}
