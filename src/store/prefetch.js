import { create } from "zustand";

export const usePrefetchStore = create((set) => ({
  total: 0,
  completed: 0,
  running: false,
  start: (total) => set({ total, completed: 0, running: true }),
  step: () =>
    set((state) => {
      const completed = state.completed + 1;
      return { completed, running: completed < state.total };
    }),
  stop: () => set({ running: false }),
}));
