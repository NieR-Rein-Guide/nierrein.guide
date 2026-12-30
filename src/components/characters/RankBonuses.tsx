import OverlapTitle from "@components/decorations/OverlapTitle";
import type { character_rank_bonus } from "@generated/prisma-dump/client";
import type { JSX } from "react";

export default function RankBonuses({
  rankBonus,
}: {
  rankBonus: character_rank_bonus[];
}): JSX.Element | null {
  if (!rankBonus?.length) return null;

  return (
    <div className="relative flex flex-col bg-grey-dark bordered p-4 pt-8 md:p-6 md:pt-10">
      <OverlapTitle>Rank bonuses</OverlapTitle>

      <ul className="flex flex-col gap-4">
        {rankBonus.map((rank, index) => (
          <li
            key={`${rank.character_id}-${index}`}
            className="flex items-center gap-3"
          >
            <span
              className="flex h-10 w-10 shrink-0 items-center justify-center"
              aria-hidden="true"
            >
              <span className="flex h-7 w-7 rotate-45 items-center justify-center border border-beige-dark">
                <span className="-rotate-45 font-mono text-xxs text-beige">
                  {rank.rank_bonus_level ?? index + 1}
                </span>
              </span>
            </span>
            <p className="text-sm leading-snug text-beige-text">
              {rank.description}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
