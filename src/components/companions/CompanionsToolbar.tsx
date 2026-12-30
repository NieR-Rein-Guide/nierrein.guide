"use client";

import { type JSX } from "react";
import classNames from "classnames";
import { FiX } from "react-icons/fi";
import { useCompanionsFilters } from "@store/companions-filters";
import ViewSelector, { type ViewType } from "@components/characters/ViewSelector";
import FilterPill from "@components/characters/FilterPill";
import FilterChip from "@components/characters/FilterChip";
import Element from "@components/Element";
import ATTRIBUTES from "@utils/attributes";

interface CompanionsToolbarProps {
  resultCount: number;
  totalCount: number;
  viewType: ViewType;
  onViewChange: (value: ViewType) => void;
}

export default function CompanionsToolbar({
  resultCount,
  totalCount,
  viewType,
  onViewChange,
}: CompanionsToolbarProps): JSX.Element {
  const attributes = useCompanionsFilters((s) => s.attributes);
  const toggleAttribute = useCompanionsFilters((s) => s.toggleAttribute);
  const clearFilters = useCompanionsFilters((s) => s.clear);

  const activeChips: { key: string; label: string; onRemove: () => void }[] = [];

  attributes.forEach((attr) => {
    activeChips.push({
      key: `attr-${attr}`,
      label: attr,
      onRemove: () => toggleAttribute(attr),
    });
  });

  const hasActiveFilters = activeChips.length > 0;

  function handleClearAll() {
    clearFilters();
  }

  return (
    <div className="flex flex-col gap-y-4 mb-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-baseline gap-x-4">
          <h2 className="text-3xl font-display text-beige-active">Companions</h2>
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
          label="Attribute"
          isActive={attributes.length > 0}
          activeCount={attributes.length}
        >
          <p className="text-lg font-labor text-beige-active mb-4">
            Filter by attribute
          </p>
          <div className="flex flex-col gap-y-2">
            {ATTRIBUTES.map((attr) => (
              <button
                key={attr}
                onClick={() => toggleAttribute(attr)}
                className={classNames(
                  "flex items-center gap-x-2 px-3 py-2 text-sm text-left transition-colors duration-150 cursor-pointer",
                  attributes.includes(attr)
                    ? "bg-beige/15 text-beige-active"
                    : "text-beige-inactive hover:bg-beige/5 hover:text-beige",
                )}
              >
                <Element size={20} type={attr} />
                {attr}
              </button>
            ))}
          </div>
        </FilterPill>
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
