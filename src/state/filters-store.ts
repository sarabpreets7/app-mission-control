import { create } from 'zustand';

import type { DatePreset, LaunchStatus, SortOption } from '@/src/types/spacex';

interface FilterStore {
  searchTerm: string;
  datePreset: DatePreset;
  statuses: LaunchStatus[];
  rocketIds: string[];
  launchpadIds: string[];
  sortBy: SortOption;
  setSearchTerm: (value: string) => void;
  setDatePreset: (value: DatePreset) => void;
  toggleStatus: (value: LaunchStatus) => void;
  toggleRocket: (value: string) => void;
  toggleLaunchpad: (value: string) => void;
  setSortBy: (value: SortOption) => void;
  clearFilters: () => void;
}

const DEFAULT_STATE = {
  searchTerm: '',
  datePreset: 'all' as DatePreset,
  statuses: [] as LaunchStatus[],
  rocketIds: [] as string[],
  launchpadIds: [] as string[],
  sortBy: 'date_desc' as SortOption,
};

function toggleValue<T>(items: T[], value: T): T[] {
  if (items.includes(value)) {
    return items.filter((item) => item !== value);
  }
  return [...items, value];
}

export const useFilterStore = create<FilterStore>((set) => ({
  ...DEFAULT_STATE,
  setSearchTerm: (searchTerm) => set({ searchTerm }),
  setDatePreset: (datePreset) => set({ datePreset }),
  toggleStatus: (value) => set((state) => ({ statuses: toggleValue(state.statuses, value) })),
  toggleRocket: (value) => set((state) => ({ rocketIds: toggleValue(state.rocketIds, value) })),
  toggleLaunchpad: (value) =>
    set((state) => ({ launchpadIds: toggleValue(state.launchpadIds, value) })),
  setSortBy: (sortBy) => set({ sortBy }),
  clearFilters: () =>
    set({
      ...DEFAULT_STATE,
    }),
}));
