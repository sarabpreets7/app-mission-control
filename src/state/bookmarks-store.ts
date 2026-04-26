import { create } from 'zustand';

import { loadBookmarks, saveBookmarks } from '@/src/lib/cache/bookmarks';

interface BookmarkStore {
  launchIds: string[];
  hydrated: boolean;
  hydrate: () => Promise<void>;
  isBookmarked: (launchId: string) => boolean;
  toggleBookmark: (launchId: string) => Promise<void>;
}

export const useBookmarksStore = create<BookmarkStore>((set, get) => ({
  launchIds: [],
  hydrated: false,
  hydrate: async () => {
    if (get().hydrated) {
      return;
    }
    const loaded = await loadBookmarks();
    set({ launchIds: loaded.launchIds, hydrated: true });
  },
  isBookmarked: (launchId) => get().launchIds.includes(launchId),
  toggleBookmark: async (launchId) => {
    const current = get().launchIds;
    const updated = current.includes(launchId)
      ? current.filter((item) => item !== launchId)
      : [...current, launchId];

    set({ launchIds: updated });
    await saveBookmarks({ launchIds: updated });
  },
}));
