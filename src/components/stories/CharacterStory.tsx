"use client";

import type { JSX } from "react";
import type { character } from "@generated/prisma-dump/client";
import { CDN_URL } from "@config/constants";
import Squares from "@components/decorations/Squares";

type StoryEntry = { story: string; image_path: string };

export function CharacterStory({
  character,
}: {
  character: character;
}): JSX.Element {
  const stories = (character.character_stories ?? []) as StoryEntry[];

  return (
    <article className="relative bordered bg-grey-dark p-4 rounded-lg">
      <Squares />
      <div key={character.character_id}>
        {stories.map(({ story, image_path }, index) => (
          <div key={index} className="my-4">
            <img
              className="mb-4"
              src={`${CDN_URL}${image_path}`}
              alt={`Story ${index + 1} image`}
              loading="lazy"
            />

            <p
              className="whitespace-pre-wrap mb-4 pl-4"
              dangerouslySetInnerHTML={{
                __html: story,
              }}
            ></p>
          </div>
        ))}
      </div>
    </article>
  );
}
