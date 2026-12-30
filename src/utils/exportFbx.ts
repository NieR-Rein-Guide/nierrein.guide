import * as THREE from "three";
import { zipSync, strToU8 } from "fflate";

interface TextureInfo {
  url: string;
  filename: string;
  relativePath: string;
}

interface ExportProgress {
  stage: "fetching-fbx" | "fetching-textures" | "bundling" | "done" | "error";
  current: number;
  total: number;
  message: string;
}

/**
 * Extracts all texture URLs from a loaded THREE.Object3D (FBX model).
 * Traverses meshes and their materials to find texture maps.
 */
export function extractTextureUrls(model: THREE.Object3D): TextureInfo[] {
  const textureMap = new Map<string, TextureInfo>();
  const baseUrl = getBaseUrlFromModel(model);

  model.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      const materials = Array.isArray(child.material)
        ? child.material
        : [child.material];

      for (const material of materials) {
        if (!material) continue;

        for (const key of Object.keys(material)) {
          const value = (material as unknown as Record<string, unknown>)[key];
          if (value instanceof THREE.Texture) {
            const url = getTextureUrl(value);
            if (url && !textureMap.has(url)) {
              const filename = extractFilename(url);
              const relativePath = getRelativePath(url, baseUrl);
              textureMap.set(url, { url, filename, relativePath });
            }
          }
        }
      }
    }
  });

  return Array.from(textureMap.values());
}

/**
 * Gets the source URL from a THREE.Texture.
 */
function getTextureUrl(texture: THREE.Texture): string | null {
  const source = texture.source;
  if (!source) return null;

  const data = source.data as unknown;
  if (data instanceof HTMLImageElement) {
    return data.src || null;
  }
  if (data instanceof ImageBitmap) {
    // ImageBitmap doesn't expose src directly, check if there's a stored URL
    return (data as unknown as { src?: string }).src ?? null;
  }
  if (typeof data === "object" && data !== null && "src" in data) {
    return (data as { src: string }).src;
  }

  return null;
}

/**
 * Extracts the base URL from the model's first texture to determine
 * the directory structure for bundling.
 */
function getBaseUrlFromModel(model: THREE.Object3D): string {
  let baseUrl = "";

  model.traverse((child) => {
    if (baseUrl) return;
    if (child instanceof THREE.Mesh) {
      const materials = Array.isArray(child.material)
        ? child.material
        : [child.material];

      for (const material of materials) {
        if (!material) continue;
        for (const key of Object.keys(material)) {
          const value = (material as unknown as Record<string, unknown>)[key];
          if (value instanceof THREE.Texture) {
            const url = getTextureUrl(value);
            if (url) {
              // Remove the filename to get the base directory
              const lastSlash = url.lastIndexOf("/");
              if (lastSlash > 0) {
                baseUrl = url.substring(0, lastSlash + 1);
                return;
              }
            }
          }
        }
      }
    }
  });

  return baseUrl;
}

/**
 * Extracts the filename from a URL.
 */
function extractFilename(url: string): string {
  const cleanUrl = url.split("?")[0].split("#")[0];
  const lastSlash = cleanUrl.lastIndexOf("/");
  return lastSlash >= 0 ? cleanUrl.substring(lastSlash + 1) : cleanUrl;
}

/**
 * Computes the relative path of a texture URL against the base URL.
 * This preserves subdirectory structure in the ZIP.
 */
function getRelativePath(url: string, baseUrl: string): string {
  const cleanUrl = url.split("?")[0].split("#")[0];
  const cleanBase = baseUrl.split("?")[0].split("#")[0];

  if (cleanUrl.startsWith(cleanBase)) {
    return cleanUrl.substring(cleanBase.length);
  }

  // Fallback: just use the filename
  return extractFilename(url);
}

/**
 * Extracts the base directory from an FBX URL.
 * e.g., "https://cdn.example.com/models/character.fbx" -> "https://cdn.example.com/models/"
 */
export function getFbxBaseUrl(fbxUrl: string): string {
  const cleanUrl = fbxUrl.split("?")[0].split("#")[0];
  const lastSlash = cleanUrl.lastIndexOf("/");
  return lastSlash >= 0 ? cleanUrl.substring(0, lastSlash + 1) : cleanUrl;
}

/**
 * Extracts the filename from an FBX URL.
 */
export function getFbxFilename(fbxUrl: string): string {
  return extractFilename(fbxUrl);
}

/**
 * Fetches a URL and returns the response as ArrayBuffer.
 */
async function fetchAsArrayBuffer(url: string): Promise<ArrayBuffer> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch ${url}: ${response.status} ${response.statusText}`);
  }
  return response.arrayBuffer();
}

/**
 * Exports an FBX model with all its textures bundled into a ZIP file.
 *
 * @param fbxUrl - The URL of the FBX file
 * @param model - The loaded THREE.Object3D model (used to extract texture URLs)
 * @param onProgress - Optional callback for progress updates
 * @returns A promise that resolves when the download is triggered
 */
export async function exportFbxWithAssets(
  fbxUrl: string,
  model: THREE.Object3D,
  onProgress?: (progress: ExportProgress) => void,
  downloadName?: string,
): Promise<void> {
  const report = (progress: ExportProgress) => onProgress?.(progress);

  try {
    // Step 1: Fetch the FBX file
    report({
      stage: "fetching-fbx",
      current: 0,
      total: 1,
      message: "Fetching FBX file...",
    });

    const fbxBuffer = await fetchAsArrayBuffer(fbxUrl);
    const fbxFilename = getFbxFilename(fbxUrl);
    const fbxBaseUrl = getFbxBaseUrl(fbxUrl);

    // Step 2: Extract texture URLs from the loaded model
    const textures = extractTextureUrls(model);

    report({
      stage: "fetching-textures",
      current: 0,
      total: textures.length,
      message: `Fetching ${textures.length} texture(s)...`,
    });

    // Step 3: Fetch all textures
    const textureBuffers = new Map<string, ArrayBuffer>();
    for (let i = 0; i < textures.length; i++) {
      const texture = textures[i];
      report({
        stage: "fetching-textures",
        current: i + 1,
        total: textures.length,
        message: `Fetching texture ${i + 1}/${textures.length}: ${texture.filename}`,
      });

      try {
        // Try to resolve the texture URL relative to the FBX base URL
        // in case the texture URL from the model is absolute but points elsewhere
        let textureUrl = texture.url;

        // If the texture URL doesn't share the same origin as the FBX,
        // try reconstructing it from the FBX base URL + relative path
        try {
          const fbxOrigin = new URL(fbxUrl).origin;
          const textureOrigin = new URL(textureUrl).origin;
          if (fbxOrigin !== textureOrigin) {
            textureUrl = fbxBaseUrl + texture.relativePath;
          }
        } catch {
          // If URL parsing fails, use the original URL
        }

        const buffer = await fetchAsArrayBuffer(textureUrl);
        textureBuffers.set(texture.relativePath, buffer);
      } catch (error) {
        console.warn(`Failed to fetch texture ${texture.url}:`, error);
        // Continue with other textures even if one fails
      }
    }

    // Step 4: Create the ZIP
    report({
      stage: "bundling",
      current: 0,
      total: 1,
      message: "Bundling files into ZIP...",
    });

    const zipData: Record<string, Uint8Array> = {
      [fbxFilename]: new Uint8Array(fbxBuffer),
    };

    for (const [relativePath, buffer] of textureBuffers) {
      zipData[relativePath] = new Uint8Array(buffer);
    }

    // Add a README to explain the bundle
    const readme = strToU8(
      `FBX Model Bundle
==============

This ZIP contains the FBX model and all its associated textures.

Files:
- ${fbxFilename} (the 3D model)
- ${textureBuffers.size} texture file(s)

To use this model:
1. Extract all files from this ZIP to a folder
2. Open the .fbx file in your 3D software (Blender, Maya, Unity, etc.)
3. The textures should be automatically detected if they are in the same
   directory structure as when exported.

Exported from nierrein.guide
`,
    );
    zipData["README.txt"] = readme;

    const zipped = zipSync(zipData, { level: 6 });

    // Step 5: Trigger download
    report({
      stage: "done",
      current: 1,
      total: 1,
      message: "Download started!",
    });

    const blob = new Blob([zipped.buffer as ArrayBuffer], {
      type: "application/zip",
    });
    const blobUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = blobUrl;

    // Generate a clean filename for the ZIP
    const baseName = downloadName
      ? downloadName.replace(/[^a-z0-9]/gi, "_").toLowerCase()
      : fbxFilename.replace(/\.fbx$/i, "");
    const zipFilename = `${baseName}_bundle.zip`;
    link.download = zipFilename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // Clean up the blob URL after a delay
    setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
  } catch (error) {
    report({
      stage: "error",
      current: 0,
      total: 1,
      message: error instanceof Error ? error.message : "Export failed",
    });
    throw error;
  }
}

export type { ExportProgress, TextureInfo };
