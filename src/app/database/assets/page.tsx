import AssetsPage from "./AssetsPage";
import { getAssetFiles, getAssetFolders } from "./data";

export default async function Page() {
  const uiFolders = await getAssetFolders();
  const uiFiles = await Promise.all(
    uiFolders.map((folder) => getAssetFiles(folder)),
  );

  const filteredFiles = uiFiles.map((files) =>
    (files ?? []).filter(
      (file) => file.endsWith(".png") || file.endsWith(".jpg"),
    ),
  );

  return <AssetsPage uiFolders={uiFolders} uiFiles={filteredFiles} />;
}
