import "server-only";

import type { NextRequest } from "next/server";

/**
 * Resolve the region from the `region` query param.
 * Returns "GLOBAL" or "JP" for use with cachedPrismaRead's regionOverride.
 *
 * This allows the CDN to cache Global and JP responses separately
 * since they have different URLs (?region=GLOBAL vs ?region=JP).
 */
export function resolveRegionFromRequest(
  request: NextRequest,
): "GLOBAL" | "JP" {
  const region = request.nextUrl.searchParams.get("region");
  return region === "JP" ? "JP" : "GLOBAL";
}
