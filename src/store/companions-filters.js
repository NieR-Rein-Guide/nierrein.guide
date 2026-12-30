import { produce } from 'immer';
import { create } from 'zustand';

export const useCompanionsFilters = create((set, get) => ({
  attributes: [],
  clear: () => set({
    attributes: [],
  }),
  computed: {
    get hasFilters() {
      return get().attributes.length > 0;
    },
    get activeCount() {
      return get().attributes.length;
    },
  },
  toggleAttribute: (attribute) =>
    set((state) => {
      const newAttributes = produce(state.attributes, (draft) => {
        const index = draft.findIndex((a) => a === attribute);
        if (index > -1) {
          draft.splice(index, 1);
        } else {
          draft.push(attribute);
        }
      });
      return { attributes: newAttributes };
    }),
}));
