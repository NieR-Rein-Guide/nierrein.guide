import type { Metadata } from "next";
import EmblemsPage from "./EmblemsPage";

export const metadata: Metadata = {
  title: "Emblems - Database - NieR Re[in] Guide",
  description: "All emblems (Abstract, Bloody, Fractured...).",
  openGraph: {
    title: "Emblems - Database",
    description: "All emblems (Abstract, Bloody, Fractured...).",
    images: ["https://nierrein.guide/database/emblems.jpg"],
    url: "https://nierrein.guide/database/emblems",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Emblems - Database",
    description: "All emblems (Abstract, Bloody, Fractured...).",
    images: ["https://nierrein.guide/database/emblems.jpg"],
  },
};

export default function Page() {
  return <EmblemsPage />;
}
