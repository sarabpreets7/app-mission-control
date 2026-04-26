import { useEffect } from 'react';
import NetInfo from '@react-native-community/netinfo';
import { useQuery, useQueryClient } from '@tanstack/react-query';

import { fetchMissionCache } from '@/src/lib/api/spacex';
import { loadMissionCache, saveMissionCache } from '@/src/lib/cache/storage';
import { logError, logWarning } from '@/src/lib/utils/error-logger';
import type { MissionCache } from '@/src/types/spacex';

export interface MissionDataState {
  cache: MissionCache;
  isFromCache: boolean;
  isStale: boolean;
  warnings: string[];
}

const CACHE_QUERY_KEY = ['mission-cache'];

async function queryMissionData(): Promise<MissionDataState> {
  const cached = await loadMissionCache();

  try {
    const remote = await fetchMissionCache(cached);
    await saveMissionCache(remote.cache);

    return {
      cache: remote.cache,
      isFromCache: false,
      isStale: remote.errors.length > 0,
      warnings: remote.errors,
    };
  } catch (error) {
    logError(error, {
      feature: 'MissionDataQuery',
      operation: 'fetchMissionCache',
    });

    if (cached) {
      const message = error instanceof Error ? error.message : 'Network unavailable';
      logWarning('Serving cached mission data because refresh failed.', {
        feature: 'MissionDataQuery',
        operation: 'fallbackToCache',
      });
      return {
        cache: cached,
        isFromCache: true,
        isStale: true,
        warnings: [message],
      };
    }

    throw error;
  }
}

export function useMissionData() {
  return useQuery({
    queryKey: CACHE_QUERY_KEY,
    queryFn: queryMissionData,
    staleTime: 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
}

export function useBackgroundSync(): void {
  const queryClient = useQueryClient();

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      if (state.isConnected) {
        logWarning('Network reconnected; invalidating mission cache query.', {
          feature: 'MissionDataQuery',
          operation: 'backgroundSync',
        });
        queryClient.invalidateQueries({ queryKey: CACHE_QUERY_KEY });
      }
    });

    return () => unsubscribe();
  }, [queryClient]);
}
