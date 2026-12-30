import StoriesContentPage from "./StoriesContentPage";
import { getAllStories } from "@models/stories";
export const instant = false;

export default async function Page() {
  const stories = await getAllStories();

  return <StoriesContentPage stories={stories} />;
}
