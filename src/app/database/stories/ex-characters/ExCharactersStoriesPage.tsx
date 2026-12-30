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

interface Props {
  characters: character[];
  initialCharacterId?: number | null;
}

export default function ExCharactersStoriesPage({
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

  if (prevInitialCharacterId !== initialCharacterId) {
    setPrevInitialCharacterId(initialCharacterId);
    setCharacterIndex(resolveCharacterId(initialCharacterId));
  }

  function handleCharacterChange(id: number) {
    setCharacterIndex(id);
    router.push(`/database/stories/ex-characters?character=${id}`);
  }

  const currentCharacter = characters.find(
    (c) => c.character_id === characterIndex,
  );
  const currentStories = (currentCharacter?.ex_stories ?? []) as {
    story: string;
    image_path: string;
  }[];

  return (
    <Layout>
      <Meta
        title="EX Characters stories - Database"
        description="EX Characters stories"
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
                subtitle="EX story"
              />
            </article>
          )}
        </div>
      </StoriesLayout>
    </Layout>
  );
}
