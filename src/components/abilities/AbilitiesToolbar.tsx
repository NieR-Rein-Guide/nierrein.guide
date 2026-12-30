"use client";

import { type JSX } from "react";
import classNames from "classnames";
import { FiX } from "react-icons/fi";
import { useAbilitiesFilters } from "@store/abilities-filters";
import ViewSelector, { type ViewType } from "@components/characters/ViewSelector";
import FilterPill from "@components/characters/FilterPill";
import FilterChip from "@components/characters/FilterChip";
import { QuickToggle } from "@components/characters/CharactersToolbar";
import Checkbox from "@components/form/Checkbox";
import { abilitiesBehaviorsTypes } from "@utils/behaviorTypes";

interface AbilitiesToolbarProps {
  resultCount: number;
  totalCount: number;
  viewType: ViewType;
  onViewChange: (value: ViewType) => void;
}

const BEHAVIOR_TYPES = Object.entries(abilitiesBehaviorsTypes).map(
  ([key, value]) => ({ key, label: value.label }),
);

export default function AbilitiesToolbar({
  resultCount,
  totalCount,
  viewType,
  onViewChange,
}: AbilitiesToolbarProps): JSX.Element {
  const behaviorTypes = useAbilitiesFilters((s) => s.behaviorTypes);
  const toggleBehaviorType = useAbilitiesFilters((s) => s.toggleBehaviorType);
  const source = useAbilitiesFilters((s) => s.source);
  const setSource = useAbilitiesFilters((s) => s.setSource);
  const clearFilters = useAbilitiesFilters((s) => s.clear);

  const activeChips: { key: string; label: string; onRemove: () => void }[] = [];

  behaviorTypes.forEach((type) => {
    activeChips.push({
      key: `behavior-${type}`,
      label: abilitiesBehaviorsTypes[type]?.label ?? type,
      onRemove: () => toggleBehaviorType(type),
    });
  });

  if (source !== "all") {
    activeChips.push({
      key: "source",
      label: source === "weapons" ? "Weapons" : "Costumes",
      onRemove: () => setSource("all"),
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
          <h2 className="text-3xl font-display text-beige-active">Abilities</h2>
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
          label="Type"
          isActive={behaviorTypes.length > 0}
          activeCount={behaviorTypes.length}
        >
          <p className="text-lg font-labor text-beige-active mb-4">
            Filter by ability type
          </p>
          <div className="flex flex-col gap-y-2">
            {BEHAVIOR_TYPES.map(({ key, label }) => (
              <Checkbox
                key={key}
                label={label}
                isChecked={behaviorTypes.includes(key)}
                setState={() => toggleBehaviorType(key)}
              />
            ))}
          </div>
        </FilterPill>

        <div className="w-px h-8 bg-beige/20 mx-1" aria-hidden="true" />

        <QuickToggle
          label="Weapons"
          isActive={source === "weapons"}
          onToggle={() => setSource(source === "weapons" ? "all" : "weapons")}
        />
        <QuickToggle
          label="Costumes"
          isActive={source === "costumes"}
          onToggle={() => setSource(source === "costumes" ? "all" : "costumes")}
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
