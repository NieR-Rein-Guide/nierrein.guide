import type { Metadata } from "next";
import AbilitiesPageRedesigned from "@components/abilities/AbilitiesPageRedesigned";

export const metadata: Metadata = {
  title: "Abilities - Database - NieR Re[in] Guide",
  description: "List of abilities.",
  openGraph: {
    title: "Abilities - Database",
    description: "List of abilities.",
    images: ["https://nierrein.guide/database/abilities.jpg"],
    url: "https://nierrein.guide/database/abilities",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Abilities - Database",
    description: "List of abilities.",
    images: ["https://nierrein.guide/database/abilities.jpg"],
  },
};

export default function Page() {
  return <AbilitiesPageRedesigned />;
}
