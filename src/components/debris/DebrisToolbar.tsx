"use client";

import { type JSX } from "react";
import classNames from "classnames";
import { FiX } from "react-icons/fi";
import { useDebrisFilters } from "@store/debris-filters";
import ViewSelector, { type ViewType } from "@components/characters/ViewSelector";
import FilterPill from "@components/characters/FilterPill";
import FilterChip from "@components/characters/FilterChip";
import { QuickToggle } from "@components/characters/CharactersToolbar";
import Checkbox from "@components/form/Checkbox";
import Star from "@components/decorations/Star";
import { CDN_URL } from "@config/constants";
import type { character } from "@generated/prisma-dump/client";

interface DebrisToolbarProps {
  characters: character[];
  resultCount: number;
  totalCount: number;
  viewType: ViewType;
  onViewChange: (value: ViewType) => void;
}

const RARITY_OPTIONS = [
  { value: "RARE", label: "2*", stars: 2 },
  { value: "S_RARE", label: "3*", stars: 3 },
  { value: "SS_RARE", label: "4*", stars: 4 },
];

export default function DebrisToolbar({
  characters,
  resultCount,
  totalCount,
  viewType,
  onViewChange,
}: DebrisToolbarProps): JSX.Element {
  const rarities = useDebrisFilters((s) => s.rarities);
  const toggleRarity = useDebrisFilters((s) => s.toggleRarity);
  const filteredCharacters = useDebrisFilters((s) => s.characters);
  const toggleCharacter = useDebrisFilters((s) => s.toggleCharacter);
  const isExalt = useDebrisFilters((s) => s.isExalt);
  const setIsExalt = useDebrisFilters((s) => s.setIsExalt);
  const clearFilters = useDebrisFilters((s) => s.clear);

  const activeChips: { key: string; label: string; onRemove: () => void }[] = [];

  rarities.forEach((rarity) => {
    const option = RARITY_OPTIONS.find((r) => r.value === rarity);
    activeChips.push({
      key: `rarity-${rarity}`,
      label: option?.label ?? `${rarity}`,
      onRemove: () => toggleRarity(rarity),
    });
  });

  filteredCharacters.forEach((ch) => {
    activeChips.push({
      key: `char-${ch.character_id}`,
      label: ch.name,
      onRemove: () => toggleCharacter(ch),
    });
  });

  if (isExalt) {
    activeChips.push({
      key: "exalt",
      label: "Exalt",
      onRemove: () => setIsExalt(false),
    });
  }

  const hasActiveFilters = activeChips.length > 0;

  function handleClearAll() {
    clearFilters();
  }

  return (
    <div className="flex flex-col gap-y-4 mb-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-baseline gap-x-4">
          <h2 className="text-3xl font-display text-beige-active">Debris</h2>
          <span className="text-sm text-beige-inactive font-labor">
            {resultCount === totalCount
              ? `${totalCount} total`
              : `${resultCount} of ${totalCount}`}
          </span>
        </div>
        <ViewSelector value={viewType} onChange={onViewChange} />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <FilterPill
          label="Rarity"
          isActive={rarities.length > 0}
          activeCount={rarities.length}
        >
          <p className="text-lg font-labor text-beige-active mb-4">
            Filter by rarity
          </p>
          <div className="flex flex-col gap-y-2">
            {RARITY_OPTIONS.map((option) => (
              <button
                key={option.value}
                onClick={() => toggleRarity(option.value)}
                className={classNames(
                  "flex items-center gap-x-3 px-3 py-2 text-sm text-left transition-colors duration-150 cursor-pointer",
                  rarities.includes(option.value)
                    ? "bg-beige/15 text-beige-active"
                    : "text-beige-inactive hover:bg-beige/5 hover:text-beige",
                )}
              >
                <div className="w-6 h-6">
                  <Star rarity={option.stars} />
                </div>
                {option.label}
              </button>
            ))}
          </div>
        </FilterPill>

        <FilterPill
          label="Character"
          isActive={filteredCharacters.length > 0}
          activeCount={filteredCharacters.length}
          contentClassName="w-[min(95vw,720px)]"
        >
          <p className="text-lg font-labor text-beige-active mb-4">
            Filter by character
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {characters.map((character) => (
              <div
                key={character.character_id}
                className="flex gap-x-2 items-center min-w-0"
              >
                <img
                  height="36"
                  width="32"
                  className="h-auto w-8 shrink-0"
                  src={`${CDN_URL}${character.image_path}`}
                  alt={character.name}
                />
                <div className="min-w-0 flex-1 [&>label]:min-w-0 [&>label>div]:truncate">
                  <Checkbox
                    label={character.name}
                    isChecked={filteredCharacters.some(
                      (ch) => ch.character_id === character.character_id,
                    )}
                    setState={() => toggleCharacter(character)}
                  />
                </div>
              </div>
            ))}
          </div>
        </FilterPill>

        <div className="w-px h-8 bg-beige/20 mx-1" aria-hidden="true" />

        <QuickToggle
          label="Exalt"
          isActive={isExalt}
          onToggle={() => setIsExalt(!isExalt)}
        />
      </div>

      {hasActiveFilters && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-beige-inactive font-labor mr-1">
            Active:
          </span>
          {activeChips.map((chip) => (
            <FilterChip
              key={chip.key}
              label={chip.label}
              onRemove={chip.onRemove}
            />
          ))}
          <button
            onClick={handleClearAll}
            className="flex items-center gap-x-1 text-xs text-beige-inactive hover:text-beige-active transition-colors duration-150 cursor-pointer ml-2 focus-visible:outline-2 focus-visible:outline-beige-active"
          >
            <FiX size={14} />
            Clear all
          </button>
        </div>
      )}
    </div>
  );
}
