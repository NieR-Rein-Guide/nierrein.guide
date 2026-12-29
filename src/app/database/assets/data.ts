import "server-only";
import { readdir } from "fs/promises";
import { resolve } from "path";
import { cacheLife } from "next/cache";

export async function getAssetFolders() {
  "use cache";
  cacheLife("default");

  return readdir(resolve(process.cwd(), "public", "ui"));
}

export async function getAssetFiles(folder: string) {
  "use cache";
  cacheLife("default");

  try {
    return await readdir(resolve(process.cwd(), "public", "ui", folder));
  } catch {
    return null;
  }
}
