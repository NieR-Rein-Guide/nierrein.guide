import type { Metadata } from "next";
import SummonsRecapPage from "./SummonsRecapPage";

export const metadata: Metadata = {
  title: "Summons Recap - NieR Re[in] Guide",
  description: "Recap of your summons.",
  openGraph: {
    title: "Summons Recap",
    description: "Recap of your summons.",
    url: "https://nierrein.guide/tools/summons-recap",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Summons Recap",
    description: "Recap of your summons.",
  },
};

export default function Page() {
  return <SummonsRecapPage />;
}
