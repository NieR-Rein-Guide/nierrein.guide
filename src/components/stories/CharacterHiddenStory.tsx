"use client";

import type { JSX } from "react";
import type { character } from "@generated/prisma-dump/client";
import { CDN_URL } from "@config/constants";

type HiddenStoryEntry = {
  Name: string;
  Number: number;
  story: string;
  image_path: string;
};

export function CharacterHiddenStory({
  character,
}: {
  character: character;
}): JSX.Element {
  const stories = (character.hidden_stories ?? []) as HiddenStoryEntry[];

  return (
    <div key={character.character_id}>
      {stories.map(({ Name, Number, story, image_path }, index) => (
        <div key={index} className="my-4">
          <h3 className="text-3xl font-medium text-beige mb-4">
            {Name} ({Number})
          </h3>
          <img
            className="mb-4"
            src={`${CDN_URL}${image_path}`}
            alt={`Story ${index + 1} image`}
            loading="lazy"
          />

          <p
            className="whitespace-pre-wrap mb-4 pl-4"
            dangerouslySetInnerHTML={{
              __html: story.replaceAll("\\n", "<br>"),
            }}
          ></p>
        </div>
      ))}
    </div>
  );
}
