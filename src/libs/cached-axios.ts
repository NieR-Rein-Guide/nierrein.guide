import "server-only";
import axios from "axios";

/**
 * Fetch a server-side GET without Next.js cache. The "use cache" directive
 * was removed because Next.js 16 cache serialization caused RangeError:
 * Maximum call stack size exceeded with large Strapi responses.
 * TODO: re-introduce caching once payload sizes are reduced.
 */
export async function cachedAxiosGetData<T = any>(url: string): Promise<T> {
  const response = await axios.get(url);
  return response.data as T;
}
