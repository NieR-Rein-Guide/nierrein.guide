"use client";

import type { JSX } from "react";
import Layout from "@components/Layout";
import Meta from "@components/Meta";
import type { character } from "@generated/prisma-dump/client";
import { CDN_URL } from "@config/constants";
import { useState } from "react";
import { useRouter } from "next/navigation";
import StoriesLayout from "@components/Layout/StoriesLayout";
import { StoryDivider } from "@components/stories/StoryContent";
import StaggeredDiamondGrid from "@components/stories/StaggeredDiamondGrid";

type HiddenStoryEntry = {
  Name: string;
  Number: number;
  story: string;
  image_path: string;
};

interface Props {
  characters: character[];
  initialCharacterId?: number | null;
}

export default function HiddenStoriesPage({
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
    router.push(`/database/stories/hidden-stories?character=${id}`);
  }

  const currentCharacter = characters.find(
    (c) => c.character_id === characterIndex,
  );
  const hiddenStories = (currentCharacter?.hidden_stories ??
    []) as HiddenStoryEntry[];

  return (
    <Layout>
      <Meta
        title="Hidden stories - Database"
        description="hidden stories"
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

          {currentCharacter && hiddenStories.length > 0 && (
            <article className="relative bordered bg-grey-dark p-6 md:p-10">
              <div className="story-reader">
                <h2 className="story-reader__title">{currentCharacter.name}</h2>
                <p className="story-reader__subtitle">Hidden stories</p>

                {hiddenStories.map(
                  ({ Name, Number, story, image_path }, index) => (
                    <div key={index}>
                      {index > 0 && <StoryDivider />}
                      <div className="story-segment">
                        <h3
                          className="story-reader__title"
                          style={{ fontSize: "1.5rem", marginBottom: "1.5rem" }}
                        >
                          {Name} ({Number})
                        </h3>
                        {image_path && (
                          <img
                            className="story-segment__image"
                            src={`${CDN_URL}${image_path}`}
                            alt={`Story illustration ${index + 1}`}
                            loading="lazy"
                          />
                        )}
                        <div
                          className="story-segment__text"
                          dangerouslySetInnerHTML={{ __html: story }}
                        />
                      </div>
                    </div>
                  ),
                )}
              </div>
            </article>
          )}
        </div>
      </StoriesLayout>
    </Layout>
  );
}
