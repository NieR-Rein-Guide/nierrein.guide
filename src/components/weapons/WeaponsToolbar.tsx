"use client";

import { type JSX } from "react";
import classNames from "classnames";
import { FiX } from "react-icons/fi";
import { useWeaponsFilters } from "@store/weapons-filters";
import { useSettingsStore } from "@store/settings";
import ViewSelector, { type ViewType } from "@components/characters/ViewSelector";
import FilterPill from "@components/characters/FilterPill";
import FilterChip from "@components/characters/FilterChip";
import { QuickToggle, SortSelect } from "@components/characters/CharactersToolbar";
import Checkbox from "@components/form/Checkbox";
import Element from "@components/Element";
import ATTRIBUTES from "@utils/attributes";
import { WEAPONS_SKILLS_TYPES, CDN_URL, VALUED_WEAPONS, VALUED_TYPES_LABEL } from "@config/constants";
import type { character } from "@generated/prisma-dump/client";

interface WeaponsToolbarProps {
  characters: character[];
  resultCount: number;
  totalCount: number;
  viewType: ViewType;
  onViewChange: (value: ViewType) => void;
  affinity: string;
  onAffinityChange: (value: string) => void;
  valuedWeaponType: string;
  onValuedWeaponTypeChange: (value: string) => void;
}

export default function WeaponsToolbar({
  characters,
  resultCount,
  totalCount,
  viewType,
  onViewChange,
  affinity,
  onAffinityChange,
  valuedWeaponType,
  onValuedWeaponTypeChange,
}: WeaponsToolbarProps): JSX.Element {

  const filteredCharacters = useWeaponsFilters((s) => s.characters);
  const toggleCharacter = useWeaponsFilters((s) => s.toggleCharacter);
  const skills = useWeaponsFilters((s) => s.skills);
  const toggleSkill = useWeaponsFilters((s) => s.toggleSkill);
  const isRefinable = useWeaponsFilters((s) => s.isRefinable);
  const setIsRefinable = useWeaponsFilters((s) => s.setIsRefinable);
  const isEX = useWeaponsFilters((s) => s.isEX);
  const setIsEX = useWeaponsFilters((s) => s.setIsEX);
  const isRD = useWeaponsFilters((s) => s.isRD);
  const setIsRD = useWeaponsFilters((s) => s.setIsRD);
  const isSubjugation = useWeaponsFilters((s) => s.isSubjugation);
  const setIsSubjugation = useWeaponsFilters((s) => s.setIsSubjugation);
  const clearFilters = useWeaponsFilters((s) => s.clear);

  const showInventory = useSettingsStore((s) => s.showInventory);
  const setShowInventory = useSettingsStore((s) => s.setShowInventory);
  const order = useSettingsStore((s) => s.order);
  const setOrder = useSettingsStore((s) => s.setOrder);

  const activeChips: { key: string; label: string; onRemove: () => void }[] = [];

  filteredCharacters.forEach((ch) => {
    activeChips.push({
      key: `char-${ch.character_id}`,
      label: ch.name,
      onRemove: () => toggleCharacter(ch),
    });
  });

  skills.forEach((skill) => {
    activeChips.push({
      key: `skill-${skill.label}`,
      label: skill.label,
      onRemove: () => toggleSkill(skill),
    });
  });

  if (isRefinable) {
    activeChips.push({
      key: "refinable",
      label: "Refinable",
      onRemove: () => setIsRefinable(false),
    });
  }
  if (isEX) {
    activeChips.push({
      key: "ex",
      label: "EX",
      onRemove: () => setIsEX(false),
    });
  }
  if (isRD) {
    activeChips.push({
      key: "rod",
      label: "RoD",
      onRemove: () => setIsRD(false),
    });
  }
  if (isSubjugation) {
    activeChips.push({
      key: "subjugation",
      label: "Subjugation",
      onRemove: () => setIsSubjugation(false),
    });
  }
  if (affinity !== "all") {
    activeChips.push({
      key: "affinity",
      label: affinity,
      onRemove: () => onAffinityChange("all"),
    });
  }
  if (showInventory) {
    activeChips.push({
      key: "inventory",
      label: "Owned only",
      onRemove: () => setShowInventory(false),
    });
  }

  const hasActiveFilters = activeChips.length > 0;

  function handleClearAll() {
    clearFilters();
    onAffinityChange("all");
    setShowInventory(false);
  }

  return (
    <div className="flex flex-col gap-y-4 mb-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-baseline gap-x-4">
          <h2 className="text-3xl font-display text-beige-active">Weapons</h2>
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
          label="Character"
          isActive={filteredCharacters.length > 0}
          activeCount={filteredCharacters.length}
          contentClassName="w-[min(95vw,720px)]"
        >
          <h3 className="text-lg font-display text-beige-active mb-4">
            Filter by character
          </h3>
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
                      (ch) => ch.name === character.name,
                    )}
                    setState={() => toggleCharacter(character)}
                  />
                </div>
              </div>
            ))}
          </div>
        </FilterPill>

        <FilterPill
          label="Skill"
          isActive={skills.length > 0}
          activeCount={skills.length}
          contentClassName="w-[min(95vw,640px)]"
        >
          <h3 className="text-lg font-display text-beige-active mb-4">
            Filter by weapon skill
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {WEAPONS_SKILLS_TYPES.map((skill) => (
              <Checkbox
                key={skill.label}
                label={skill.label}
                isChecked={skills.some((sk) => sk.label === skill.label)}
                setState={() => toggleSkill(skill)}
              />
            ))}
          </div>
        </FilterPill>

        <FilterPill
          label="Affinity"
          isActive={affinity !== "all"}
          activeCount={affinity !== "all" ? 1 : 0}
        >
          <h3 className="text-lg font-display text-beige-active mb-4">
            Filter by affinity
          </h3>
          <div className="flex flex-col gap-y-2">
            <button
              onClick={() => onAffinityChange("all")}
              className={classNames(
                "flex items-center gap-x-2 px-3 py-2 text-sm text-left transition-colors duration-150 cursor-pointer",
                affinity === "all"
                  ? "bg-beige/15 text-beige-active"
                  : "text-beige-inactive hover:bg-beige/5 hover:text-beige transition-colors duration-150",
              )}
            >
              All affinities
            </button>
            {ATTRIBUTES.map((attr) => (
              <button
                key={attr}
                onClick={() => onAffinityChange(attr)}
                className={classNames(
                  "flex items-center gap-x-2 px-3 py-2 text-sm text-left transition-colors duration-150 cursor-pointer",
                  affinity === attr
                    ? "bg-beige/15 text-beige-active"
                    : "text-beige-inactive hover:bg-beige/5 hover:text-beige transition-colors duration-150",
                )}
              >
                <Element size={20} type={attr} />
                {attr}
              </button>
            ))}
          </div>
        </FilterPill>

        <div className="w-px h-8 bg-beige/20 mx-1" aria-hidden="true" />

        <QuickToggle label="Refinable" isActive={isRefinable} onToggle={() => setIsRefinable(!isRefinable)} />
        <QuickToggle label="EX" isActive={isEX} onToggle={() => setIsEX(!isEX)} />
        <QuickToggle label="RoD" isActive={isRD} onToggle={() => setIsRD(!isRD)} />
        <QuickToggle label="Subjugation" isActive={isSubjugation} onToggle={() => setIsSubjugation(!isSubjugation)} />
        <QuickToggle
          label="Owned"
          isActive={showInventory}
          onToggle={() => setShowInventory(!showInventory)}
        />

        <div className="ml-auto flex items-center gap-2">
          {viewType === "table" && (
            <SortSelect
              label="Highlight"
              value={valuedWeaponType}
              onChange={onValuedWeaponTypeChange}
              options={Object.entries(VALUED_WEAPONS).map(([key]) => ({
                value: key,
                label: VALUED_TYPES_LABEL[key]?.label ?? key,
              }))}
            />
          )}
          <SortSelect
            label="Order"
            value={order}
            onChange={(v) => setOrder(v as "desc" | "library")}
            options={[
              { value: "desc", label: "Release date" },
              { value: "library", label: "Library" },
            ]}
          />
        </div>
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
