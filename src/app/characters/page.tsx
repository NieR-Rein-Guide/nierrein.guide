import type { Metadata } from "next";
import CharactersPageRedesigned from "@components/characters/CharactersPageRedesigned";

export const metadata: Metadata = {
  title: "Costumes - NieR Re[in] Guide",
  description: "Costumes in the database.",
  openGraph: {
    title: "Costumes",
    description: "Costumes in the database.",
    images: ["https://nierrein.guide/cover-characters.jpg"],
    url: "https://nierrein.guide/characters",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Costumes",
    description: "Costumes in the database.",
    images: ["https://nierrein.guide/cover-characters.jpg"],
  },
};

export default function Page() {
  return <CharactersPageRedesigned />;
}
