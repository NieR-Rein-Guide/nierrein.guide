import type { Metadata } from "next";
import WeaponsPageRedesigned from "@components/weapons/WeaponsPageRedesigned";

export const metadata: Metadata = {
  title: "Weapons - NieR Re[in] Guide",
  description: "All the weapons of NieR Re[in]carnation",
  openGraph: {
    title: "Weapons",
    description: "All the weapons of NieR Re[in]carnation",
    images: ["https://nierrein.guide/cover-weapons.jpg"],
    url: "https://nierrein.guide/weapons",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Weapons",
    description: "All the weapons of NieR Re[in]carnation",
    images: ["https://nierrein.guide/cover-weapons.jpg"],
  },
};

export default function Page() {
  return <WeaponsPageRedesigned />;
}
