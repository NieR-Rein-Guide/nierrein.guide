import * as Tabs from "@radix-ui/react-tabs";
import { CDN_URL } from "@config/constants";
import { character, costume } from "@generated/prisma-dump/client";
import type { JSX } from "react";
import ViewTab from "@components/decorations/ViewTab";

export default function CostumeViewTabs({
  currentCharacter,
  currentCostume,
}: {
  currentCharacter: character;
  currentCostume: costume;
}): JSX.Element {
  const costumeImage = currentCostume.image_path_base
    ? `${CDN_URL}${currentCostume.image_path_base}battle.png`
    : "/decorations/costume_empty_standard.png";
  const characterImage = currentCharacter.image_path
    ? `${CDN_URL}${currentCharacter.image_path}`
    : "/icons/characters.png";

  return (
    <>
      <Tabs.List className="grid grid-cols-2 gap-6">
        <ViewTab
          value="costume"
          imageSrc={costumeImage}
          label="Costume"
        />
        <ViewTab
          value="character"
          imageSrc={characterImage}
          label="Character"
          imgClassName="object-top"
        />
      </Tabs.List>
    </>
  );
}
