"use client";

import type { ComponentProps } from "react";
import Weapons from "@components/pages/weapons";
import { useFilteredWeapons } from "@hooks/useFilteredWeapons";
import { useCostumesFilters } from "@store/costumes-filters";

export default function WeaponsIndex({
  weapons,
  abilitiesLookup,
  characters,
}: ComponentProps<typeof Weapons>) {
  const filteredCharacters = useCostumesFilters((state) => state.characters);
  const { filteredWeapons } = useFilteredWeapons({
    weapons,
    filteredCharacters,
  });

  return (
    <Weapons
      weapons={filteredWeapons}
      abilitiesLookup={abilitiesLookup}
      characters={characters}
    />
  );
}
