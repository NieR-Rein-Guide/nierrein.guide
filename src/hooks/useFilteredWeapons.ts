import { filterWeapons } from "@components/pages/weapons";
import { character } from "@generated/prisma-dump/client";
import { useInventoryStore } from "@store/inventory";
import { useSettingsStore } from "@store/settings";
import { useMemo } from "react";
import { useCurrentDate } from "@components/CurrentDateProvider";

interface FilteredWeapons {
  weapons;
  filteredCharacters: character[];
}

export function useFilteredWeapons({
  weapons,
  filteredCharacters,
}: FilteredWeapons) {
  const currentDate = useCurrentDate();
  const showUnreleasedContent = useSettingsStore(
    (state) => state.showUnreleasedContent,
  );
  const showInventory = useSettingsStore((state) => state.showInventory);
  const ownedWeapons = useInventoryStore((state) => state.weapons);

  const filteredWeapons = useMemo(
    () =>
      filterWeapons(weapons, {
        ownedWeapons,
        showUnreleasedContent,
        showInventory,
        filteredCharacters,
        now: currentDate,
      }),
    [
      weapons,
      ownedWeapons,
      showUnreleasedContent,
      showInventory,
      filteredCharacters,
      currentDate,
    ],
  );

  return {
    filteredWeapons,
  };
}
