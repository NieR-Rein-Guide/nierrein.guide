import GuidesPage from "./GuidesPage";
import { getAllGuides } from "@models/guide";

export default async function Page() {
  const guides = await getAllGuides();

  return <GuidesPage guides={guides} />;
}
