import AsyncStorage from '@react-native-async-storage/async-storage';

const BOOKMARKS_KEY = 'mission-control:bookmarks:v1';

export interface BookmarkStoreShape {
  launchIds: string[];
}

export async function loadBookmarks(): Promise<BookmarkStoreShape> {
  const raw = await AsyncStorage.getItem(BOOKMARKS_KEY);
  if (!raw) {
    return { launchIds: [] };
  }

  try {
    const parsed = JSON.parse(raw) as BookmarkStoreShape;
    return {
      launchIds: Array.isArray(parsed.launchIds) ? parsed.launchIds : [],
    };
  } catch {
    return { launchIds: [] };
  }
}

export async function saveBookmarks(state: BookmarkStoreShape): Promise<void> {
  await AsyncStorage.setItem(BOOKMARKS_KEY, JSON.stringify(state));
}
