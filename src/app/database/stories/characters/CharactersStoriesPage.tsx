"use client";

import type { JSX } from "react";
import Layout from "@components/Layout";
import Meta from "@components/Meta";
import type { character } from "@generated/prisma-dump/client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import StoriesLayout from "@components/Layout/StoriesLayout";
import { StoryContent } from "@components/stories/StoryContent";
import StaggeredDiamondGrid from "@components/stories/StaggeredDiamondGrid";
import { trackEvent } from "@utils/umami";

interface Props {
  characters: character[];
  initialCharacterId?: number | null;
}

export default function CharactersStoriesPage({
  characters,
  initialCharacterId,
}: Props): JSX.Element {
  const router = useRouter();

  const resolveCharacterId = (id: number | null | undefined): number =>
    characters.some((character) => character.character_id === id)
      ? (id as number)
      : characters[0].character_id;

  const [characterIndex, setCharacterIndex] = useState(() =>
    resolveCharacterId(initialCharacterId),
  );
  const [prevInitialCharacterId, setPrevInitialCharacterId] =
    useState(initialCharacterId);

  // Sync the selection when the URL changes (shared links, back/forward).
  if (prevInitialCharacterId !== initialCharacterId) {
    setPrevInitialCharacterId(initialCharacterId);
    setCharacterIndex(resolveCharacterId(initialCharacterId));
  }

  function handleCharacterChange(id: number) {
    const character = characters.find((c) => c.character_id === id);
    trackEvent("story-select", {
      type: "character",
      id,
      name: character?.name ?? "unknown",
    });
    setCharacterIndex(id);
    router.push(`/database/stories/characters?character=${id}`);
  }

  const currentCharacter = characters.find(
    (c) => c.character_id === characterIndex,
  );
  const currentStories = (currentCharacter?.character_stories ?? []) as {
    story: string;
    image_path: string;
  }[];

  return (
    <Layout>
      <Meta
        title="Characters stories - Database"
        description="Characters stories"
        cover="https://nierrein.guide/cover-stories.jpg"
      />

      <StoriesLayout>
        <div>
          <StaggeredDiamondGrid
            items={characters.map((character) => ({
              id: character.character_id,
              name: character.name,
              imagePath: character.image_path,
            }))}
            selectedId={characterIndex}
            onSelect={handleCharacterChange}
            ariaLabel="Select a character"
          />

          {currentCharacter && currentStories.length > 0 && (
            <article className="relative bordered bg-grey-dark p-6 md:p-10">
              <StoryContent
                stories={currentStories}
                title={currentCharacter.name}
                subtitle="Character story"
              />
            </article>
          )}
        </div>
      </StoriesLayout>
    </Layout>
  );
}
