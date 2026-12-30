import type { Metadata } from "next";
import LoadoutBuilderPage from "./LoadoutBuilderPage";

export const metadata: Metadata = {
  title: "Loadout Builder - NieR Re[in] Guide",
  description: "Build and share your NieR Re[in]carnation loadouts.",
  openGraph: {
    title: "Loadout Builder",
    description: "Build and share your NieR Re[in]carnation loadouts.",
    url: "https://nierrein.guide/tools/loadout-builder",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Loadout Builder",
    description: "Build and share your NieR Re[in]carnation loadouts.",
  },
};

export default function Page() {
  return <LoadoutBuilderPage />;
}
