"use client";

import type { JSX } from "react";
import Layout from "@components/Layout";
import Meta from "@components/Meta";
import Link from "next/link";
import SVG from "react-inlinesvg";
import type { character } from "@generated/prisma-dump/client";
import { useState } from "react";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
import StoriesLayout from "@components/Layout/StoriesLayout";
import { CharacterStory } from "@components/stories/CharacterStory";

interface Props {
  characters: character[];
}

export default function CharactersStoriesPage({
  characters,
}: Props): JSX.Element {
  const [characterIndex, setCharacterIndex] = useState(
    characters[0].character_id
  );

  return (
    <Layout>
      <Meta
        title="Characters stories - Database"
        description="Characters stories"
        cover="https://nierrein.guide/cover-stories.jpg"
      />

      <nav className="mb-16">
        <Link href="/database" passHref={true} className="btn">
          <SVG src="/decorations/arrow-left.svg" className="h-6" />
          <span>Return to Database</span>
        </Link>
      </nav>

      <StoriesLayout>
        <div className="relative">
          <div className="flex items-center gap-y-4 gap-x-4 bg-grey-dark border border-beige/50 p-4 mb-8">
            <FormControl className="flex-1">
              <InputLabel id="season-index">Character</InputLabel>
              <Select
                labelId="season-index"
                value={characterIndex}
                label="Type"
                onChange={(e) => {
                  setCharacterIndex(e.target.value);
                }}
              >
                {characters.map((character) => (
                  <MenuItem
                    key={character.character_id}
                    value={character.character_id}
                  >
                    {character.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </div>

          {characters
            .filter((character) => character.character_id === characterIndex)
            .map((character) => (
              <CharacterStory
                key={character.character_id}
                character={character}
              />
            ))}
        </div>
      </StoriesLayout>
    </Layout>
  );
}
