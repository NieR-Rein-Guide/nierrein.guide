import { notFound } from "next/navigation";
import AssetsFolderPage from "./AssetsFolderPage";
import { getAssetFiles } from "../data";

export default async function Page({
  params,
}: {
  params: Promise<{ folder: string }>;
}) {
  const { folder } = await params;
  const files = await getAssetFiles(folder);

  if (!files) notFound();

  const filteredFiles = files.filter(
    (file) => file.endsWith(".png") || file.endsWith(".jpg"),
  );

  return <AssetsFolderPage files={filteredFiles} folder={folder} />;
}
