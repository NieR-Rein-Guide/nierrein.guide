"use client";

import { type JSX } from "react";
import * as Popover from "@radix-ui/react-popover";
import classNames from "classnames";
import { FiX, FiChevronDown } from "react-icons/fi";
import { useCostumesFilters } from "@store/costumes-filters";
import { useSettingsStore } from "@store/settings";
import { useReducedMotion } from "@utils/useReducedMotion";
import { trackEvent } from "@utils/umami";
import ViewSelector, { type ViewType } from "./ViewSelector";
import FilterPill from "./FilterPill";
import FilterChip from "./FilterChip";
import Checkbox from "@components/form/Checkbox";
import Element from "@components/Element";
import ATTRIBUTES from "@utils/attributes";
import { SKILLS_TYPES, CDN_URL } from "@config/constants";
import type { character } from "@generated/prisma-dump/client";

interface CharactersToolbarProps {
  characters: character[];
  resultCount: number;
  totalCount: number;
  viewType: ViewType;
  onViewChange: (value: ViewType) => void;
  affinity: string;
  onAffinityChange: (value: string) => void;
}

export default function CharactersToolbar({
  characters,
  resultCount,
  totalCount,
  viewType,
  onViewChange,
  affinity,
  onAffinityChange,
}: CharactersToolbarProps): JSX.Element {

  const filteredCharacters = useCostumesFilters((s) => s.characters);
  const toggleCharacter = useCostumesFilters((s) => s.toggleCharacter);
  const skills = useCostumesFilters((s) => s.skills);
  const toggleSkill = useCostumesFilters((s) => s.toggleSkill);
  const limited = useCostumesFilters((s) => s.limited);
  const setLimited = useCostumesFilters((s) => s.setLimited);
  const collab = useCostumesFilters((s) => s.collab);
  const setCollab = useCostumesFilters((s) => s.setCollab);
  const story = useCostumesFilters((s) => s.story);
  const setStory = useCostumesFilters((s) => s.setStory);
  const rod = useCostumesFilters((s) => s.rod);
  const setRod = useCostumesFilters((s) => s.setRod);
  const clearFilters = useCostumesFilters((s) => s.clear);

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

  if (limited) {
    activeChips.push({
      key: "limited",
      label: "Limited",
      onRemove: () => setLimited(false),
    });
  }
  if (collab) {
    activeChips.push({
      key: "collab",
      label: "Collab",
      onRemove: () => setCollab(false),
    });
  }
  if (story) {
    activeChips.push({
      key: "story",
      label: "Story/EX",
      onRemove: () => setStory(false),
    });
  }
  if (rod) {
    activeChips.push({
      key: "rod",
      label: "RoD",
      onRemove: () => setRod(false),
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
    trackEvent("filter-clear-all", { page: "costumes" });
    clearFilters();
    onAffinityChange("all");
    setShowInventory(false);
  }

  return (
    <div className="flex flex-col gap-y-4 mb-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-baseline gap-x-4">
          <h2 className="text-3xl font-display text-beige-active">Costumes</h2>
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
        >
          <p className="text-lg font-labor text-beige-active mb-4">
            Filter by character skill
          </p>
          <div className="grid grid-cols-2 gap-3">
            {SKILLS_TYPES.map((skill) => (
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
          <p className="text-lg font-labor text-beige-active mb-4">
            Filter by affinity
          </p>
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

        <QuickToggle label="Limited" isActive={limited} onToggle={() => setLimited(!limited)} />
        <QuickToggle label="Collab" isActive={collab} onToggle={() => setCollab(!collab)} />
        <QuickToggle label="Story/EX" isActive={story} onToggle={() => setStory(!story)} />
        <QuickToggle label="RoD" isActive={rod} onToggle={() => setRod(!rod)} />
        <QuickToggle
          label="Owned"
          isActive={showInventory}
          onToggle={() => setShowInventory(!showInventory)}
        />

        <div className="ml-auto flex items-center gap-2">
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

export function SortSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
}): JSX.Element {
  const reducedMotion = useReducedMotion();
  const currentLabel = options.find((o) => o.value === value)?.label ?? value;

  return (
    <Popover.Root>
      <Popover.Trigger asChild>
        <button
          className={classNames(
            "flex items-center gap-x-2 px-3 py-2 text-sm font-labor cursor-pointer",
            "bg-grey-dark border border-beige/20 text-beige-inactive",
            "hover:border-beige/50 hover:text-beige transition-colors duration-150",
            "focus-visible:outline-2 focus-visible:outline-beige-active focus-visible:outline-offset-2",
          )}
          aria-label={`${label}: ${currentLabel}`}
        >
          <span className="text-beige-inactive/60">{label}:</span>
          <span className="text-beige">{currentLabel}</span>
          <FiChevronDown size={16} className="text-beige shrink-0" aria-hidden="true" />
        </button>
      </Popover.Trigger>

      <Popover.Portal>
        <Popover.Content
          sideOffset={8}
          align="end"
          className={classNames(
            "z-50 bg-grey-dark border border-beige/30 p-2 shadow-2xl",
            "min-w-[160px]",
            reducedMotion
              ? ""
              : "data-[state=open]:animate-popover-in data-[state=closed]:animate-popover-out",
          )}
          style={{
            transformOrigin: "var(--radix-popover-content-transform-origin)",
          }}
        >
          <div className="flex flex-col">
            {options.map((option) => (
              <Popover.Close asChild key={option.value}>
                <button
                  onClick={() => {
                    trackEvent("sort-change", {
                      label: label.toLowerCase(),
                      value: option.value,
                    });
                    onChange(option.value);
                  }}
                  className={classNames(
                    "flex items-center gap-x-2 px-3 py-2 text-sm text-left transition-colors duration-150 cursor-pointer",
                    "focus-visible:outline-2 focus-visible:outline-beige-active",
                    option.value === value
                      ? "bg-beige/15 text-beige-active"
                      : "text-beige-inactive hover:bg-beige/5 hover:text-beige transition-colors duration-150",
                  )}
                >
                  <span
                    className={classNames(
                      "inline-block w-2 h-2 rotate-45 border transition-colors duration-150",
                      option.value === value
                        ? "bg-beige-active border-beige-active"
                        : "border-beige/40",
                    )}
                    aria-hidden="true"
                  />
                  {option.label}
                </button>
              </Popover.Close>
            ))}
          </div>
          <Popover.Arrow className="fill-beige/30" />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

export function QuickToggle({
  label,
  isActive,
  onToggle,
}: {
  label: string;
  isActive: boolean;
  onToggle: () => void;
}): JSX.Element {
  return (
    <button
      onClick={() => {
        trackEvent("filter-toggle", {
          filter: label.toLowerCase().replace(/\s+/g, "-"),
          active: !isActive,
        });
        onToggle();
      }}
      aria-pressed={isActive}
      className={classNames(
        "flex items-center gap-x-2 px-3 py-2 text-sm font-labor cursor-pointer",
        "border transition-colors duration-150",
        "focus-visible:outline-2 focus-visible:outline-beige-active focus-visible:outline-offset-2",
        isActive
          ? "bg-beige/15 border-beige/60 text-beige-active"
          : "bg-grey-dark border-beige/20 text-beige-inactive hover:border-beige/50 hover:text-beige transition-colors duration-150",
      )}
    >
      <span
        className={classNames(
          "inline-block w-2 h-2 rotate-45 border transition-colors duration-150",
          isActive
            ? "bg-beige-active border-beige-active"
            : "border-beige/40",
        )}
        aria-hidden="true"
      />
      {label}
    </button>
  );
}
