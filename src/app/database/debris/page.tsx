import type { Metadata } from "next";
import DebrisPageRedesigned from "@components/debris/DebrisPageRedesigned";

export const metadata: Metadata = {
  title: "Debris - Database - NieR Re[in] Guide",
  description: "List of debris.",
  openGraph: {
    title: "Debris - Database",
    description: "List of debris.",
    images: ["https://nierrein.guide/database/debris.jpg"],
    url: "https://nierrein.guide/database/debris",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Debris - Database",
    description: "List of debris.",
    images: ["https://nierrein.guide/database/debris.jpg"],
  },
};

export default function Page() {
  return <DebrisPageRedesigned />;
}
