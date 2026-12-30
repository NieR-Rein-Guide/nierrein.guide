import { produce } from 'immer';
import { create } from 'zustand';

export const useDebrisFilters = create((set, get) => ({
  rarities: [],
  characters: [],
  isExalt: false,
  clear: () => set({
    rarities: [],
    characters: [],
    isExalt: false,
  }),
  computed: {
    get hasFilters() {
      return get().rarities.length > 0 ||
        get().characters.length > 0 ||
        get().isExalt;
    },
    get activeCount() {
      let count = 0;
      if (get().rarities.length > 0) count += get().rarities.length;
      if (get().characters.length > 0) count += get().characters.length;
      if (get().isExalt) count += 1;
      return count;
    },
  },
  toggleRarity: (rarity) =>
    set((state) => {
      const newRarities = produce(state.rarities, (draft) => {
        const index = draft.findIndex((r) => r === rarity);
        if (index > -1) {
          draft.splice(index, 1);
        } else {
          draft.push(rarity);
        }
      });
      return { rarities: newRarities };
    }),
  toggleCharacter: (character) =>
    set((state) => {
      const newCharacters = produce(state.characters, (draft) => {
        const index = draft.findIndex((ch) => ch.character_id === character.character_id);
        if (index > -1) {
          draft.splice(index, 1);
        } else {
          draft.push(character);
        }
      });
      return { characters: newCharacters };
    }),
  setIsExalt: (isExalt) => set({ isExalt }),
}));
