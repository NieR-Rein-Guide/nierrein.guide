import type { Metadata } from "next";
import TierlistBuilderCostumesPage from "./TierlistBuilderCostumesPage";

export const metadata: Metadata = {
  title: "Tierlist Builder - Costumes - NieR Re[in] Guide",
  description: "Build your own costumes tier list.",
  openGraph: {
    title: "Tierlist Builder - Costumes",
    description: "Build your own costumes tier list.",
    images: ["https://nierrein.guide/tools/tierlist-costumes.jpg"],
    url: "https://nierrein.guide/tools/tierlist-builder/costumes",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Tierlist Builder - Costumes",
    description: "Build your own costumes tier list.",
    images: ["https://nierrein.guide/tools/tierlist-costumes.jpg"],
  },
};

export default function Page() {
  return <TierlistBuilderCostumesPage />;
}
