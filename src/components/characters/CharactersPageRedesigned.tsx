"use client";

import { useMemo, useState, type JSX } from "react";
import { useRegionSWR } from "@hooks/useRegionSWR";
import LoadingState from "@components/LoadingState";
import ErrorState from "@components/ErrorState";
import Layout from "@components/Layout";
import { useSettingsStore } from "@store/settings";
import { useInventoryStore } from "@store/inventory";
import { useCostumesFilters } from "@store/costumes-filters";
import { useCurrentDate } from "@components/CurrentDateProvider";
import CharactersToolbar from "@components/characters/CharactersToolbar";
import { CostumesGrid, CostumesTable, filterCostumes, type ICostume } from "@components/pages/costumes";
import type { character } from "@generated/prisma-dump/client";
import type { ViewType } from "@components/characters/ViewSelector";

interface CharactersData {
  costumes: ICostume[];
  abilitiesLookup: Record<string, string>;
  charactersLookup: Record<string, string>;
  characters: character[];
}

export default function CharactersPageRedesigned(): JSX.Element {
  const { data, error, isLoading, mutate } = useRegionSWR<CharactersData>("/api/characters");

  const currentDate = useCurrentDate();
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

  const costumes = data?.costumes ?? [];
  const abilitiesLookup = data?.abilitiesLookup ?? {};
  const charactersLookup = data?.charactersLookup ?? {};
  const characters = data?.characters ?? [];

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
      rod,
      affinity,
      currentDate,
    ],
  );

  function handleViewChange(value: ViewType) {
    setDatabaseDisplayType(value);
  }

  if (isLoading) {
    return (
      <Layout hasContainer={false}>
        <LoadingState message="Loading costumes..." />
      </Layout>
    );
  }

  if (error || !data) {
    return (
      <Layout hasContainer={false}>
        <ErrorState error={error} onRetry={() => mutate()} message="Failed to load costumes." />
      </Layout>
    );
  }

  return (
    <Layout hasContainer={false}>
      <div className={(databaseDisplayType as ViewType) === "table" ? "w-full px-2 md:px-4 lg:px-8 py-8" : "container py-8"}>
        <CharactersToolbar
          characters={characters}
          resultCount={filteredCostumes.length}
          totalCount={costumes.length}
          viewType={databaseDisplayType as ViewType}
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

        {(databaseDisplayType as ViewType) === "table" && (
          <CostumesTable
            costumes={filteredCostumes}
            abilitiesLookup={abilitiesLookup}
            charactersLookup={charactersLookup}
          />
        )}

        {["grid", "compact"].includes(databaseDisplayType as ViewType) && (
          <CostumesGrid
            costumes={filteredCostumes}
            abilitiesLookup={abilitiesLookup}
            charactersLookup={charactersLookup}
            isSmall={(databaseDisplayType as ViewType) === "compact"}
            isLibrary={order === "library"}
          />
        )}
      </div>
    </Layout>
  );
}
