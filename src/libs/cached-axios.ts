import "server-only";
import axios from "axios";
import { cacheLife } from "next/cache";

async function getAxiosDataCached(url: string): Promise<unknown> {
  "use cache";
  cacheLife("default");

  const response = await axios.get(url);
  return response.data;
}

/** Cache a server-side GET by its complete URL and isolate caller mutations. */
export async function cachedAxiosGetData<T = any>(url: string): Promise<T> {
  const result = await getAxiosDataCached(url);
  return structuredClone(result) as T;
}
