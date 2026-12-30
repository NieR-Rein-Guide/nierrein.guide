"use client";

import type { JSX } from "react";
import Layout from "@components/Layout";
import Meta from "@components/Meta";
import Link from "next/link";
import SVG from "react-inlinesvg";
import type { character } from "@generated/prisma-dump/client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
import Squares from "@components/decorations/Squares";
import StoriesLayout from "@components/Layout/StoriesLayout";
import { RodCharacterStory } from "@components/stories/RodCharacterStory";

interface Props {
  characters: character[];
  initialCharacterId?: number | null;
}

export default function RodCharactersStoriesPage({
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
  const [prevInitialCharacterId, setPrevInitialCharacterId] = useState(
    initialCharacterId,
  );

  // Sync the selection when the URL changes (shared links, back/forward).
  if (prevInitialCharacterId !== initialCharacterId) {
    setPrevInitialCharacterId(initialCharacterId);
    setCharacterIndex(resolveCharacterId(initialCharacterId));
  }

  function handleCharacterChange(id: number) {
    setCharacterIndex(id);
    router.push(`/database/stories/rod-characters?character=${id}`);
  }

  return (
    <Layout>
      <Meta
        title="RoD Characters stories - Database"
        description="RoD Characters stories"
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
              <InputLabel id="season-index">RoD Character</InputLabel>
              <Select
                labelId="season-index"
                value={characterIndex}
                label="Type"
                onChange={(e) => {
                  handleCharacterChange(e.target.value);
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

          <article className="relative bordered bg-grey-dark p-4 rounded-lg">
            <Squares />
            {characters
              .filter((character) => character.character_id === characterIndex)
              .map((character) => (
                <RodCharacterStory
                  key={character.character_id}
                  character={character}
                />
              ))}
          </article>
        </div>
      </StoriesLayout>
    </Layout>
  );
}
