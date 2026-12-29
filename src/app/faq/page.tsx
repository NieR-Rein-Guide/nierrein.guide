import FAQPage from "./FAQPage";
import { getFAQ } from "@models/faq";

export default async function Page() {
  const FAQ = await getFAQ();

  return <FAQPage FAQ={FAQ} />;
}
