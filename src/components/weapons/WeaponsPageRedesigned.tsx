"use client";

import { useEffect, useMemo, useState, type JSX } from "react";
import { useRegionSWR } from "@hooks/useRegionSWR";
import LoadingState from "@components/LoadingState";
import ErrorState from "@components/ErrorState";
import Layout from "@components/Layout";
import { useSettingsStore } from "@store/settings";
import { useInventoryStore } from "@store/inventory";
import { useWeaponsFilters } from "@store/weapons-filters";
import { useCurrentDate } from "@components/CurrentDateProvider";
import WeaponsToolbar from "@components/weapons/WeaponsToolbar";
import {
  WeaponsGrid,
  WeaponsTable,
  filterWeapons,
  type IWeapon,
} from "@components/pages/weapons";
import type { character } from "@generated/prisma-dump/client";
import type { ViewType } from "@components/characters/ViewSelector";

interface WeaponsPageData {
  weapons: IWeapon[];
  abilitiesLookup: { [key: string]: string };
  characters: character[];
}

export default function WeaponsPageRedesigned(): JSX.Element {
  const { data, error, isLoading, mutate } = useRegionSWR<WeaponsPageData>("/api/weapons-page");

  const currentDate = useCurrentDate();
  const showInventory = useSettingsStore((s) => s.showInventory);
  const order = useSettingsStore((s) => s.order);
  const ownedWeapons = useInventoryStore((s) => s.weapons);
  const skills = useWeaponsFilters((s) => s.skills);
  const filteredCharacters = useWeaponsFilters((s) => s.characters);
  const isRefinable = useWeaponsFilters((s) => s.isRefinable);
  const isEX = useWeaponsFilters((s) => s.isEX);
  const isRD = useWeaponsFilters((s) => s.isRD);
  const isSubjugation = useWeaponsFilters((s) => s.isSubjugation);
  const [affinity, setAffinity] = useState("all");
  const [valuedWeaponType, setValuedWeaponType] = useState("none");

  const databaseDisplayType = useSettingsStore((s) => s.databaseDisplayType);
  const setDatabaseDisplayType = useSettingsStore((s) => s.setDatabaseDisplayType);
  const [displayType, setDisplayType] = useState<ViewType>("grid");

  useEffect(() => {
    setDisplayType(databaseDisplayType as ViewType);
  }, [databaseDisplayType]);

  const weapons = data?.weapons ?? [];
  const abilitiesLookup = data?.abilitiesLookup ?? {};
  const characters = data?.characters ?? [];

  const filteredWeapons = useMemo(
    () =>
      filterWeapons(weapons, {
        skills,
        filteredCharacters,
        ownedWeapons,
        showInventory,
        isRefinable,
        isEX,
        isRD,
        isSubjugation,
        affinity,
        now: currentDate,
      }),
    [
      weapons,
      skills,
      filteredCharacters,
      ownedWeapons,
      showInventory,
      isRefinable,
      isEX,
      isRD,
      isSubjugation,
      affinity,
      currentDate,
    ],
  );

  function handleViewChange(value: ViewType) {
    setDisplayType(value);
    setDatabaseDisplayType(value);
  }

  if (isLoading) {
    return (
      <Layout hasContainer={false}>
        <LoadingState message="Loading weapons..." />
      </Layout>
    );
  }

  if (error || !data) {
    return (
      <Layout hasContainer={false}>
        <ErrorState error={error} onRetry={() => mutate()} message="Failed to load weapons." />
      </Layout>
    );
  }

  return (
    <Layout hasContainer={false}>
      <div className={displayType === "table" ? "w-full px-2 md:px-4 lg:px-8 py-8" : "container py-8"}>
        <WeaponsToolbar
          characters={characters}
          resultCount={filteredWeapons.length}
          totalCount={weapons.length}
          viewType={displayType}
          onViewChange={handleViewChange}
          affinity={affinity}
          onAffinityChange={setAffinity}
          valuedWeaponType={valuedWeaponType}
          onValuedWeaponTypeChange={setValuedWeaponType}
        />

        {showInventory && ownedWeapons.length === 0 && (
          <div className="bg-grey-dark text-beige border-b border-beige-inactive/50 p-8 text-center mb-6">
            <img
              className="inline-block"
              src="/decorations/fio-confused.png"
              alt="Fio confused"
            />
            <p className="mt-4">
              You have not yet added weapons to your inventory.
            </p>
            <p>Switch to Grid view and check the weapons you own.</p>
          </div>
        )}

        {displayType === "table" && (
          <WeaponsTable
            weapons={filteredWeapons}
            abilitiesLookup={abilitiesLookup}
            valuedWeaponType={valuedWeaponType}
          />
        )}

        {["grid", "compact"].includes(displayType) && (
          <WeaponsGrid
            weapons={filteredWeapons}
            isSmall={displayType === "compact"}
            isLibrary={order === "library"}
          />
        )}
      </div>
    </Layout>
  );
}
