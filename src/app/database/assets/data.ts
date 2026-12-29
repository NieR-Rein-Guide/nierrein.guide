import "server-only";
import { readdir } from "fs/promises";
import { resolve } from "path";

export async function getAssetFolders() {
  return readdir(resolve(process.cwd(), "public", "ui"));
}

export async function getAssetFiles(folder: string) {
  try {
    return await readdir(resolve(process.cwd(), "public", "ui", folder));
  } catch {
    return null;
  }
}
