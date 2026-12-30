import { notFound } from "next/navigation";
import StoryPage from "./StoryPage";
import { getStory } from "@models/stories";
export const instant = false;

interface StoryPageProps {
  params: Promise<{ slug: string }>;
}

export default async function Page({ params }: StoryPageProps) {
  const { slug } = await params;
  const story = await getStory(slug);

  if (!story) notFound();

  return <StoryPage story={story} />;
}
