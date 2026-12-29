import "server-only";

/** Return the current server date. Cache removed — see cached-prisma.ts. */
export async function getCachedCurrentDate(): Promise<Date> {
  return new Date();
}
