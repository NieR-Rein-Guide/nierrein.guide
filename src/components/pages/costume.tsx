"use client";

import Meta from "@components/Meta";
import Layout from "@components/Layout";
import CostumeDetails from "@components/CharacterInfo";
import { useEffect, useState, type ComponentProps, type JSX } from "react";
import CharacterCostumes from "@components/characters/CharacterCostumes";
import CostumeViewTabs from "@components/characters/CostumeViewTabs";
import slug from "slugg";
import classNames from "classnames";
import { CDN_URL } from "@config/constants";
import {
  character,
  character_rank_bonus,
  costume,
  costume_ability,
  costume_ability_link,
  costume_skill,
  costume_skill_link,
  costume_stat,
  debris,
  emblem,
} from "@generated/prisma-dump/client";
import * as Tabs from "@radix-ui/react-tabs";
import DebrisThumbnail from "@components/DebrisThumbnail";
import Squares from "@components/decorations/Squares";
import OverlapTitle from "@components/decorations/OverlapTitle";
import RankBonuses from "@components/characters/RankBonuses";
import StoryViewTabs from "@components/stories/StoryViewTabs";
import { CharacterStory } from "@components/stories/CharacterStory";
import { ExCharacterStory } from "@components/stories/ExCharacterStory";
import { RodCharacterStory } from "@components/stories/RodCharacterStory";
import { CharacterHiddenStory } from "@components/stories/CharacterHiddenStory";

type Costume = costume & {
  costume_ability_link: (costume_ability_link & {
    costume_ability: costume_ability;
  })[];
  costume_skill_link: (costume_skill_link & {
    costume_skill: costume_skill;
  })[];
  costume_stat: costume_stat[];
  character: character & {
    debris: debris;
  };
  emblem: emblem;
};

interface CharactersPageProps {
  currentCharacter: character;
  selectedCostume: costume;
  costumes: Costume[];
  abilities;
  skills;
  stats;
  rankBonus: character_rank_bonus[];
}

export default function CostumePage({
  currentCharacter,
  selectedCostume,
  costumes,
  abilities,
  skills,
  stats,
  rankBonus,
}: CharactersPageProps): JSX.Element {
  const [currentCostume, setCurrentCostume] = useState<Costume | null>(
    (selectedCostume as Costume) || costumes[0],
  );

  // Select the first costume if the character changes
  useEffect(() => {
    if (selectedCostume) return;
    setCurrentCostume(costumes[0]);
  }, [costumes, currentCharacter]);

  // Update current route without refetching the page or resetting local state.
  useEffect(() => {
    if (currentCharacter && currentCostume) {
      window.history.pushState(
        null,
        "",
        `/characters/${slug(currentCharacter.name)}/${slug(
          currentCostume.title
        )}`
      );
    }
  }, [currentCostume]);

  return (
    <Layout>
      <Meta
        title={`${currentCharacter.name} - ${
          selectedCostume?.title ?? costumes[0].title
        }`}
        cover={`${CDN_URL}${currentCostume.image_path_base}full.png`}
        description={currentCostume.description}
      />

      <Tabs.Root className="mt-8" defaultValue="costume">
        <CostumeViewTabs
          currentCharacter={currentCharacter}
          currentCostume={currentCostume}
        />

        <div className="mt-12 md:mt-0 md:col-span-10">
          <Tabs.Content value="costume">
            <div className="hidden md:block">
              <CharacterCostumes
                costumes={costumes.filter(
                  () =>
                    currentCostume.character_id ===
                    currentCharacter.character_id
                )}
                setCostume={setCurrentCostume}
                currentCostume={currentCostume}
              />
            </div>

            {costumes.length > 0 && (
              <CostumeDetails
                key="details"
                character={currentCharacter}
                costume={currentCostume as ComponentProps<typeof CostumeDetails>["costume"]}
                abilities={
                  abilities?.[currentCostume.costume_id]?.toSorted(
                    (a, b) => a[0].ability_slot - b[0].ability_slot
                  ) || []
                }
                skill={skills[currentCostume.costume_id]}
                stats={stats[currentCostume.costume_id]}
                rankBonus={rankBonus}
              />
            )}
          </Tabs.Content>

          <Tabs.Content className="flex flex-col gap-8 md:mt-6" value="character">
            <div className="relative bg-grey-dark bordered p-4 pt-8 md:p-6 md:pt-10">
              <OverlapTitle>Stories</OverlapTitle>

              <Tabs.Root defaultValue="character">
                <StoryViewTabs />

                <div className="mt-12 md:mt-0 md:col-span-10">
                  <Tabs.Content className="flex flex-col gap-8" value="character">
                    <CharacterStory
                      character={currentCharacter}
                      framed={false}
                    />
                  </Tabs.Content>
                  <Tabs.Content className="flex flex-col gap-8" value="ex-story">
                    <ExCharacterStory character={currentCharacter} />
                  </Tabs.Content>
                  <Tabs.Content className="flex flex-col gap-8" value="rod-story">
                    <RodCharacterStory character={currentCharacter} />
                  </Tabs.Content>
                  <Tabs.Content
                    className="flex flex-col gap-8"
                    value="hidden-story"
                  >
                    <CharacterHiddenStory character={currentCharacter} />
                  </Tabs.Content>
                </div>
              </Tabs.Root>
            </div>

            <div
              className={classNames(
                "grid grid-cols-1 gap-8",
                rankBonus.length > 0 && "md:grid-cols-2"
              )}
            >
              <RankBonuses rankBonus={rankBonus} />

              <div className="relative bg-grey-dark bordered p-4 pt-8 md:p-6 md:pt-10">
                <Squares />
                <OverlapTitle>Character Exalt Debris</OverlapTitle>
                <div className="flex items-center">
                  <div className="relative mr-4 shrink-0">
                    <DebrisThumbnail
                      sizeClasses="h-20 w-20"
                      {...currentCostume.character.debris}
                    />
                  </div>
                  <div className="flex flex-col items-start">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <strong className="font-display text-2xl text-beige">
                        {currentCostume.character.debris?.name ?? "WIP"}
                      </strong>
                      <span className="bg-brown px-2 py-1 text-xs">
                        Lv. 100
                      </span>
                    </div>
                    <p className="text-beige-text">
                      <span>
                        {currentCostume.character.debris?.description_long ??
                          "WIP"}
                      </span>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </Tabs.Content>
        </div>
      </Tabs.Root>
    </Layout>
  );
}
