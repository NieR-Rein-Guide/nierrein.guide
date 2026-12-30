import React, { Dispatch, SetStateAction, type JSX } from "react";
import CostumeThumbnail from "@components/CostumeThumbnail";
import classNames from "classnames";
import RARITY from "@utils/rarity";
import { CDN_URL } from "@config/constants";
import { costume } from "@generated/prisma-dump/client";

export default function CharacterCostumes({
  currentCostume,
  setCostume,
  costumes,
}: {
  currentCostume: costume;
  setCostume: Dispatch<SetStateAction<costume | null>>;
  costumes: costume[];
}): JSX.Element {
  const selectedCharacterCostumes = costumes.toSorted(
    (a, b) => RARITY[a.rarity] - RARITY[b.rarity]
  );

  return (
    <div className="my-2 p-2">
      <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10">
        {selectedCharacterCostumes.map((costume) => (
          <div
            key={costume.costume_id}
            className="inline-flex flex-col justify-center items-center p-1 cursor-pointer relative group"
            onClick={() => setCostume(costume)}
          >
            <CostumeThumbnail
              src={`${CDN_URL}${costume.image_path_base}battle.png`}
              alt={`${costume.title} thumbnail`}
              rarity={RARITY[costume.rarity]}
              sizeClasses="min-h-16 min-w-16 h-16 w-16"
              imgClasses={classNames(
                "transition-[filter] duration-150 filter group-hover:brightness-100",
                currentCostume.costume_id === costume.costume_id
                  ? ""
                  : "brightness-50"
              )}
            />
            <span className="text-xxs text-center text-beige leading-none mt-2 font-mono">
              {costume.title ? costume.title : "No translation yet."}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
