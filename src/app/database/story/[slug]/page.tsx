import { notFound } from "next/navigation";
import StoryPage from "./StoryPage";
import { getAllStories, getStory } from "@models/stories";

// Preserves the previous `fallback: true` behavior:
// known slugs are prerendered at build time, unknown slugs are
// rendered on demand at request time (and then cached).

interface StoryPageProps {
  params: Promise<{ slug: string }>;
}

export default async function Page({ params }: StoryPageProps) {
  const { slug } = await params;
  const story = await getStory(slug);

  if (!story) notFound();

  return <StoryPage story={story} />;
}

export async function generateStaticParams() {
  const stories = await getAllStories();

  const params = stories.map((story) => ({
    slug: story.attributes.slug,
  }));

  return params.length ? params : [{ slug: "__placeholder__" }];
}
