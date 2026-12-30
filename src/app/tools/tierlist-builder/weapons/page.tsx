import type { Metadata } from "next";
import TierlistBuilderWeaponsPage from "./TierlistBuilderWeaponsPage";

export const metadata: Metadata = {
  title: "Tierlist Builder - Weapons - NieR Re[in] Guide",
  description: "Build your own tier list.",
  openGraph: {
    title: "Tierlist Builder - Weapons",
    description: "Build your own tier list.",
    images: ["https://nierrein.guide/tools/tierlist-weapons.jpg"],
    url: "https://nierrein.guide/tools/tierlist-builder/weapons",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Tierlist Builder - Weapons",
    description: "Build your own tier list.",
    images: ["https://nierrein.guide/tools/tierlist-weapons.jpg"],
  },
};

export default function Page() {
  return <TierlistBuilderWeaponsPage />;
}
