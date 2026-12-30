import { produce } from 'immer';
import { create } from 'zustand';

export const useAbilitiesFilters = create((set, get) => ({
  behaviorTypes: [],
  source: 'all', // 'all' | 'weapons' | 'costumes'
  clear: () => set({
    behaviorTypes: [],
    source: 'all',
  }),
  computed: {
    get hasFilters() {
      return get().behaviorTypes.length > 0 || get().source !== 'all';
    },
    get activeCount() {
      let count = 0;
      if (get().behaviorTypes.length > 0) count += get().behaviorTypes.length;
      if (get().source !== 'all') count += 1;
      return count;
    },
  },
  toggleBehaviorType: (type) =>
    set((state) => {
      const newTypes = produce(state.behaviorTypes, (draft) => {
        const index = draft.findIndex((t) => t === type);
        if (index > -1) {
          draft.splice(index, 1);
        } else {
          draft.push(type);
        }
      });
      return { behaviorTypes: newTypes };
    }),
  setSource: (source) => set({ source }),
}));
