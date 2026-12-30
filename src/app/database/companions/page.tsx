import type { Metadata } from "next";
import CompanionsPageRedesigned from "@components/companions/CompanionsPageRedesigned";

export const metadata: Metadata = {
  title: "Companions - Database - NieR Re[in] Guide",
  description: "List of companions.",
  openGraph: {
    title: "Companions - Database",
    description: "List of companions.",
    images: ["https://nierrein.guide/database/companions.jpg"],
    url: "https://nierrein.guide/database/companions",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Companions - Database",
    description: "List of companions.",
    images: ["https://nierrein.guide/database/companions.jpg"],
  },
};

export default function Page() {
  return <CompanionsPageRedesigned />;
}
