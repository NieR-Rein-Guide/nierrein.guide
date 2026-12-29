import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useSettingsStore = create(
  persist(
    (set) => ({
      region: 'GLOBAL', // 'GLOBAL' | 'JP'
      eventsDisplayType: 'listing', // 'timeline' | 'listing'
      databaseDisplayType: "grid", // 'table' | 'grid'
      showCharactersSelection: false,
      showUnreleasedContent: false,
      showInventory: false,
      order: 'desc', // 'desc' | 'library'
      stoneTowerSlabsPercent: 0, // 0 | 33 | 67 | 100
      cursedGodSlabsPercent: 0, // 0 | 33 | 67 | 100
      awakeningLevel: 0, // 0 | 1 | 2 | 3 | 4 | 5
      skillLevel: 14,
      ascendLevel: 4,
      isExalted: false,
      setShowUnreleasedContent: (showUnreleasedContent) =>
        set({ showUnreleasedContent }),
      setShowCharactersSelection: (showCharactersSelection) =>
        set({ showCharactersSelection }),
      setDatabaseDisplayType: (databaseDisplayType) =>
        set({ databaseDisplayType }),
      setEventsDisplayType: (eventsDisplayType) =>
        set({ eventsDisplayType }),
      setStoneTowerSlabsPercent: (stoneTowerSlabsPercent) =>
        set({ stoneTowerSlabsPercent }),
      setCursedGodSlabsPercent: (cursedGodSlabsPercent) =>
        set({ cursedGodSlabsPercent }),
      setAwakeningLevel: (awakeningLevel) =>
        set({ awakeningLevel }),
      setSkillLevel: (skillLevel) =>
        set({ skillLevel }),
      setAscendLevel: (ascendLevel) =>
        set({ ascendLevel }),
      setShowInventory: (showInventory) =>
        set({ showInventory }),
      setOrder: (order) =>
        set({ order }),
      setRegion: (region) =>
        set({ region }),
      setIsExalted: (isExalted) =>
        set({ isExalted }),
    }),
    {
      name: "settings",
    }
  )
);
