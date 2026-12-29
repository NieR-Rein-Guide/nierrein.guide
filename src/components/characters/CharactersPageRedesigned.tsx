"use client";

import { useEffect, useMemo, useState, type JSX } from "react";
import Meta from "@components/Meta";
import Layout from "@components/Layout";
import { useSettingsStore } from "@store/settings";
import { useInventoryStore } from "@store/inventory";
import { useCostumesFilters } from "@store/costumes-filters";
import { useCurrentDate } from "@components/CurrentDateProvider";
import CharactersToolbar from "@components/characters/CharactersToolbar";
import { CostumesGrid, CostumesTable, filterCostumes, type ICostume } from "@components/pages/costumes";
import type { character } from "@generated/prisma-dump/client";
import type { ViewType } from "@components/characters/ViewSelector";

interface CharactersPageRedesignedProps {
  costumes: ICostume[];
  abilitiesLookup;
  charactersLookup;
  characters: character[];
}

export default function CharactersPageRedesigned({
  costumes,
  abilitiesLookup,
  charactersLookup,
  characters,
}: CharactersPageRedesignedProps): JSX.Element {
  const currentDate = useCurrentDate();
  const showUnreleasedContent = useSettingsStore((s) => s.showUnreleasedContent);
  const showInventory = useSettingsStore((s) => s.showInventory);
  const order = useSettingsStore((s) => s.order);
  const ownedCostumes = useInventoryStore((s) => s.costumes);
  const skills = useCostumesFilters((s) => s.skills);
  const filteredCharacters = useCostumesFilters((s) => s.characters);
  const limited = useCostumesFilters((s) => s.limited);
  const collab = useCostumesFilters((s) => s.collab);
  const story = useCostumesFilters((s) => s.story);
  const rod = useCostumesFilters((s) => s.rod);
  const [affinity, setAffinity] = useState("all");

  const databaseDisplayType = useSettingsStore((s) => s.databaseDisplayType);
  const setDatabaseDisplayType = useSettingsStore((s) => s.setDatabaseDisplayType);
  const [displayType, setDisplayType] = useState<ViewType>("grid");

  useEffect(() => {
    setDisplayType(databaseDisplayType as ViewType);
  }, [databaseDisplayType]);

  function handleViewChange(value: ViewType) {
    setDisplayType(value);
    setDatabaseDisplayType(value);
  }

  const filteredCostumes = useMemo(
    () =>
      filterCostumes(costumes, {
        limited,
        collab,
        story,
        characters: filteredCharacters,
        skills,
        ownedCostumes,
        showInventory,
        showUnreleasedContent,
        rod,
        affinity,
        now: currentDate,
      }),
    [
      costumes,
      limited,
      collab,
      story,
      filteredCharacters,
      skills,
      ownedCostumes,
      showInventory,
      showUnreleasedContent,
      rod,
      affinity,
      currentDate,
    ],
  );

  return (
    <Layout hasContainer={false}>
      <Meta
        title="Costumes"
        description={`${costumes.length} costumes in the database.`}
        cover="https://nierrein.guide/cover-characters.jpg"
      />

      <div className={displayType === "table" ? "w-full px-2 md:px-4 lg:px-8 py-8" : "container py-8"}>
        <CharactersToolbar
          characters={characters}
          resultCount={filteredCostumes.length}
          totalCount={costumes.length}
          viewType={displayType}
          onViewChange={handleViewChange}
          affinity={affinity}
          onAffinityChange={setAffinity}
        />

        {showInventory && ownedCostumes.length === 0 && (
          <div className="bg-grey-dark text-beige border-b border-beige-inactive/50 p-8 text-center mb-6">
            <img
              className="inline-block"
              src="/decorations/fio-confused.png"
              alt="Fio confused"
            />
            <p className="mt-4">
              You have not yet added costumes to your inventory.
            </p>
            <p>Switch to Grid view and check the costumes you own.</p>
          </div>
        )}

        {displayType === "table" && (
          <CostumesTable
            costumes={filteredCostumes}
            abilitiesLookup={abilitiesLookup}
            charactersLookup={charactersLookup}
            showUnreleasedContent={showUnreleasedContent}
          />
        )}

        {["grid", "compact"].includes(displayType) && (
          <CostumesGrid
            costumes={filteredCostumes}
            abilitiesLookup={abilitiesLookup}
            charactersLookup={charactersLookup}
            showUnreleasedContent={showUnreleasedContent}
            isSmall={displayType === "compact"}
            isLibrary={order === "library"}
          />
        )}
      </div>
    </Layout>
  );
}
