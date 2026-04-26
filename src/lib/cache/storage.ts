import AsyncStorage from '@react-native-async-storage/async-storage';

import type { MissionCache } from '@/src/types/spacex';

const CACHE_KEY = 'mission-control:cache:v1';

export async function saveMissionCache(cache: MissionCache): Promise<void> {
  await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(cache));
}

export async function loadMissionCache(): Promise<MissionCache | null> {
  const raw = await AsyncStorage.getItem(CACHE_KEY);
  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw) as MissionCache;
  } catch {
    return null;
  }
}
